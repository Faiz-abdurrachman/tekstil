"use client";

import React, {
  Component,
  Suspense,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { PoseAngle, RekaConfig } from "@/core/types";
import { GarmentMesh } from "./GarmentMesh";
import { getGarmentMeta } from "./model-registry";

type OrbitControlsImpl = React.ComponentRef<typeof OrbitControls>;

const POSE_ANGLE_RAD: Record<PoseAngle, number> = {
  front: 0,
  side: 1.18,
  back: Math.PI,
};

export interface GarmentCanvasHandle {
  captureFrontBack: () => Promise<{ front: string; back: string }>;
  captureCurrent: () => string | null;
  captureStudioJpeg: () => string | null;
  setPresetAngle: (angle: PoseAngle | null) => void;
  resetView: () => void;
}

interface GarmentCanvasProps {
  textureUrl: string;
  config: RekaConfig;
  autoRotate?: boolean;
  hideShadows?: boolean;
  interactive?: boolean;
  fixedPoseAngle?: PoseAngle;
  className?: string;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CameraAndCaptureBridge({
  cameraZ,
  controlsRef,
  glRef,
}: {
  cameraZ: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  glRef: React.MutableRefObject<HTMLCanvasElement | null>;
}) {
  const { gl, camera } = useThree();
  glRef.current = gl.domElement;

  React.useEffect(() => {
    camera.position.set(0, 0.08, cameraZ);
    camera.lookAt(0, 0, 0);
    controlsRef.current?.update();
  }, [camera, cameraZ, controlsRef]);

  return null;
}

export const GarmentCanvas = forwardRef<GarmentCanvasHandle, GarmentCanvasProps>(
  function GarmentCanvas(
    {
      textureUrl,
      config,
      autoRotate = false,
      hideShadows = false,
      interactive = true,
      fixedPoseAngle,
      className = "",
    },
    ref
  ) {
    const meta = getGarmentMeta(config.model_type);
    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const canvasDomRef = useRef<HTMLCanvasElement | null>(null);
    const [forcedAngleY, setForcedAngleY] = useState<number | null>(null);

    useImperativeHandle(ref, () => ({
      captureCurrent: () => {
        if (!canvasDomRef.current) return null;
        return canvasDomRef.current.toDataURL("image/png");
      },
      captureStudioJpeg: () => {
        const src = canvasDomRef.current;
        if (!src || src.width === 0 || src.height === 0) return null;
        const out = document.createElement("canvas");
        out.width = 768;
        out.height = 1024;
        const ctx = out.getContext("2d");
        if (!ctx) return src.toDataURL("image/png");
        // Pure white studio backdrop matching VITON-HD / IDM-VTON / Leffa garment segmentation training distribution
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, out.width, out.height);
        const pad = 24;
        const maxW = out.width - pad * 2;
        const maxH = out.height - pad * 2;
        const scale = Math.min(maxW / src.width, maxH / src.height);
        const drawW = src.width * scale;
        const drawH = src.height * scale;
        ctx.drawImage(src, (out.width - drawW) / 2, (out.height - drawH) / 2, drawW, drawH);
        return out.toDataURL("image/jpeg", 0.94);
      },
      setPresetAngle: (angle: PoseAngle | null) => {
        controlsRef.current?.reset();
        setForcedAngleY(angle ? POSE_ANGLE_RAD[angle] : null);
      },
      captureFrontBack: async () => {
        const waitFrames = () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          );
        controlsRef.current?.reset();
        setForcedAngleY(0);
        await waitFrames();
        const front = canvasDomRef.current?.toDataURL("image/png") ?? "";

        setForcedAngleY(Math.PI);
        await waitFrames();
        const back = canvasDomRef.current?.toDataURL("image/png") ?? "";

        setForcedAngleY(null);
        return { front, back };
      },
      resetView: () => {
        setForcedAngleY(null);
        controlsRef.current?.reset();
      },
    }));

    const resolvedAngleY =
      forcedAngleY !== null
        ? forcedAngleY
        : fixedPoseAngle
          ? POSE_ANGLE_RAD[fixedPoseAngle]
          : interactive
            ? null
            : 0;

    const fallback2D = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl bg-[#F1EAE0] p-6 text-center">
        <img
          src={textureUrl}
          alt="Pratinjau 2D kain batik"
          className="h-44 w-44 rounded-xl border border-[#E3D8CA] object-cover shadow-sm"
        />
        <div className="max-w-xs space-y-1">
          <p className="text-xs font-bold text-[#1E3A5F]">Mode Hemat Perangkat (WebGL 3D Nonaktif)</p>
          <p className="text-xs leading-relaxed text-[#5A4A3F]">
            Browser tidak mengaktifkan akselerasi 3D. Anda tetap bisa memeriksa motif 2D tajam dan
            menghitung kecukupan kain (0% WebGL) di halaman penjahit.
          </p>
        </div>
      </div>
    );

    return (
      <div className={`relative h-full w-full overflow-hidden rounded-2xl bg-[#F1EAE0] ${className}`}>
        <WebGLErrorBoundary fallback={fallback2D}>
          <Canvas
            shadows={!hideShadows}
            dpr={hideShadows ? 2 : [1, 2]}
            camera={{ position: [0, 0.08, meta.cameraZ], fov: 36 }}
            gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
          >
            {/* Transparent WebGL clear color so captureCurrent() exports crisp alpha PNG & captureStudioJpeg() exports studio card for Neural VTON */}
            <ambientLight intensity={0.88} color="#FFF9F2" />
            <directionalLight
              position={[2.2, 3.0, 2.8]}
              intensity={1.15}
              color="#FFF6EA"
              castShadow={!hideShadows}
            />
            <directionalLight position={[-2.4, 1.8, 1.8]} intensity={0.55} color="#EBF2FA" />
            <directionalLight position={[0.0, 2.0, -2.8]} intensity={0.45} color="#FFF3E0" />

            <Suspense fallback={null}>
              <GarmentMesh
                textureUrl={textureUrl}
                config={config}
                autoRotate={autoRotate}
                forcedAngleY={resolvedAngleY}
              />
              {!hideShadows && (
                <ContactShadows
                  position={[0, -0.58, 0]}
                  opacity={0.28}
                  scale={2.4}
                  blur={2.4}
                  far={1.4}
                  color="#3D2516"
                />
              )}
            </Suspense>

            {interactive && (
              <OrbitControls
                ref={controlsRef}
                enablePan={false}
                minDistance={0.85}
                maxDistance={2.8}
                minPolarAngle={Math.PI * 0.25}
                maxPolarAngle={Math.PI * 0.72}
                enableDamping
                dampingFactor={0.08}
                onStart={() => setForcedAngleY(null)}
              />
            )}

            <CameraAndCaptureBridge
              cameraZ={meta.cameraZ}
              controlsRef={controlsRef}
              glRef={canvasDomRef}
            />
          </Canvas>
        </WebGLErrorBoundary>
      </div>
    );
  }
);
