// Episode 11: one three.js world, posed per frame by the Director (story.ts).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { World } from "./world";
import { FLASH_AT } from "./rig";
import { Director } from "./story";

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const dir = useMemo(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.fog = new THREE.Fog("#ffe3ef", 60, 300);
    return new Director(new World());
  }, [gl, scene]);
  dir.update(f, camera as THREE.PerspectiveCamera);
  (scene.fog as THREE.Fog).color.set(dir.w.fog);
  return <primitive object={dir.w.root} dispose={null} />;
};

export const Episode: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [0.85, 0.6, 0.35, 0.12][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#2b2f9c" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.6, far: 1200 }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#fffbe8", opacity: flash }} />}
    </AbsoluteFill>
  );
};
