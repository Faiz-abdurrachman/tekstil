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
import type { RekaConfig } from "@/core/types";
import { GarmentMesh } from "./GarmentMesh";
import { getGarmentMeta } from "./model-registry";

type OrbitControlsImpl = React.ComponentRef<typeof OrbitControls>;

export interface GarmentCanvasHandle {
  captureFrontBack: () => Promise<{ front: string; back: string }>;
  captureCurrent: () => string | null;
  resetView: () => void;
}

interface GarmentCanvasProps {
  textureUrl: string;
  config: RekaConfig;
  autoRotate?: boolean;
  hideShadows?: boolean;
  interactive?: boolean;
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

    const fallback2D = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl bg-[#F1EAE0] p-6 text-center">
        <img
          src={textureUrl}
          alt="Pratinjau 2D kain batik"
          className="h-48 w-48 rounded-xl border border-[#E3D8CA] object-cover shadow-sm"
        />
        <p className="max-w-xs text-sm text-[#635449]">
          Perangkat tidak mendukung WebGL 3D. Menampilkan pratinjau motif 2D agar Anda tetap dapat
          memeriksa warna dan menghitung kecukupan kain.
        </p>
      </div>
    );

    return (
      <div className={`relative h-full w-full overflow-hidden rounded-2xl bg-[#F1EAE0] ${className}`}>
        <WebGLErrorBoundary fallback={fallback2D}>
          <Canvas
            shadows={!hideShadows}
            dpr={hideShadows ? 3 : [1, 2]}
            camera={{ position: [0, 0.08, meta.cameraZ], fov: 36 }}
            gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
          >
            {/* Transparent WebGL clear color so captureCurrent() exports crisp alpha PNG for Full-Body Try-On! */}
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
                forcedAngleY={interactive ? forcedAngleY : 0}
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
                minPolarAngle={Math.PI * 0.22}
                maxPolarAngle={Math.PI * 0.78}
                dampingFactor={0.08}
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
