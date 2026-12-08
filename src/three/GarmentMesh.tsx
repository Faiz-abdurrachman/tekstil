"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { RekaConfig } from "@/core/types";
import { GARMENT_MODELS, getGarmentMeta } from "./model-registry";

interface GarmentMeshProps {
  textureUrl: string;
  config: RekaConfig;
  autoRotate?: boolean;
  forcedAngleY?: number | null;
}

// Preload all 4 lightweight garment GLBs for instant model switching
for (const m of GARMENT_MODELS) {
  useGLTF.preload(m.glbPath);
}

export function GarmentMesh({
  textureUrl,
  config,
  autoRotate = false,
  forcedAngleY = null,
}: GarmentMeshProps) {
  const meta = getGarmentMeta(config.model_type);
  const { scene } = useGLTF(meta.glbPath);
  const groupRef = useRef<THREE.Group>(null);

  // Clone scene graph safely so switching garments or textures never mutates cached glTF
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  // Load main batik texture + right-panel texture clone (for real-time Sanggit seam demonstration!)
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const mainTex = loader.load(textureUrl);
    mainTex.wrapS = THREE.RepeatWrapping;
    mainTex.wrapT = THREE.RepeatWrapping;
    mainTex.colorSpace = THREE.SRGBColorSpace;
    mainTex.flipY = false;
    mainTex.anisotropy = 8;

    const rightTex = mainTex.clone();
    rightTex.needsUpdate = true;

    return { mainTex, rightTex };
  }, [textureUrl]);

  // Dispose GPU textures on change/unmount
  useEffect(() => {
    return () => {
      textures.mainTex.dispose();
      textures.rightTex.dispose();
    };
  }, [textures]);

  // Build cotton PBR materials once per texture/config update
  const materials = useMemo(() => {
    const { mainTex, rightTex } = textures;

    mainTex.repeat.set(config.uv_scale, config.uv_scale);
    mainTex.offset.set(config.uv_offset_x, config.uv_offset_y);
    mainTex.needsUpdate = true;

    // Live Sanggit demonstration:
    // When Sanggit ON -> front-right placket matches front-left seamlessly (offset identical)
    // When Sanggit OFF -> realistic non-sanggit vertical/horizontal mismatch across buttons!
    rightTex.repeat.set(config.uv_scale, config.uv_scale);
    if (config.sanggit_enabled) {
      rightTex.offset.set(config.uv_offset_x, config.uv_offset_y);
    } else {
      rightTex.offset.set(config.uv_offset_x + 0.14, config.uv_offset_y + 0.17);
    }
    rightTex.needsUpdate = true;

    const bodyLeftBack = new THREE.MeshStandardMaterial({
      map: mainTex,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const bodyRight = new THREE.MeshStandardMaterial({
      map: rightTex,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const solidCombo = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.combo_color_hex || "#1C1917"),
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const trim = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2D1D14"),
      roughness: 0.42,
      metalness: 0.08,
    });

    return {
      bodyLeftBack,
      bodyRight,
      sleeves: config.combo_solid_enabled ? solidCombo : bodyLeftBack,
      collarCuff: config.combo_solid_enabled ? solidCombo : bodyLeftBack,
      solidCombo,
      trim,
    };
  }, [
    textures,
    config.uv_scale,
    config.uv_offset_x,
    config.uv_offset_y,
    config.sanggit_enabled,
    config.combo_solid_enabled,
    config.combo_color_hex,
  ]);

  useEffect(() => {
    return () => {
      materials.bodyLeftBack.dispose();
      materials.bodyRight.dispose();
      materials.solidCombo.dispose();
      materials.trim.dispose();
    };
  }, [materials]);

  // Assign named material slots deterministically across all 4 GLB models
  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const origName = Array.isArray(obj.material)
        ? obj.material[0]?.name ?? ""
        : obj.material?.name ?? "";
      const meshName = obj.name.toLowerCase();

      if (origName.includes("mat_trim") || meshName.includes("button")) {
        obj.material = materials.trim;
      } else if (
        origName.includes("mat_batik_body_right") ||
        meshName.includes("front_right")
      ) {
        obj.material = materials.bodyRight;
      } else if (
        origName.includes("mat_batik_sleeves") ||
        meshName.includes("sleeve")
      ) {
        obj.material = materials.sleeves;
      } else if (
        origName.includes("mat_batik_collar_cuff") ||
        meshName.includes("collar") ||
        meshName.includes("cuff") ||
        meshName.includes("lapel")
      ) {
        obj.material = materials.collarCuff;
      } else {
        obj.material = materials.bodyLeftBack;
      }
    });
  }, [clonedScene, materials]);

  const targetFitScale = useMemo<[number, number, number]>(() => {
    if (config.fit_style === "slim") return [0.91, 0.99, 0.92];
    if (config.fit_style === "relaxed") return [1.09, 1.03, 1.07];
    return [1.0, 1.0, 1.0];
  }, [config.fit_style]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Smoothly morph 3D garment silhouette when switching Slim Fit / Regular / Relaxed
    const lerpAlpha = Math.min(1, delta * 9);
    groupRef.current.scale.x += (targetFitScale[0] - groupRef.current.scale.x) * lerpAlpha;
    groupRef.current.scale.y += (targetFitScale[1] - groupRef.current.scale.y) * lerpAlpha;
    groupRef.current.scale.z += (targetFitScale[2] - groupRef.current.scale.z) * lerpAlpha;

    if (forcedAngleY !== null) {
      groupRef.current.rotation.y = forcedAngleY;
    } else if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={[0, meta.yOffset, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}
