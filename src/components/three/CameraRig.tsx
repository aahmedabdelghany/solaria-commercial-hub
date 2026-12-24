import { ComponentRef, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CameraMode, ShopUnit } from '../../types';

interface CameraRigProps {
  cameraMode: CameraMode;
  selectedUnit: ShopUnit | null;
}

export function CameraRig({ cameraMode, selectedUnit }: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 56, 76));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const isAnimating = useRef(false);

  useEffect(() => {
    if (cameraMode === 'top') {
      desiredPos.current.set(0, 108, 0.01);
      desiredTarget.current.set(0, 0, 0);
      isAnimating.current = true;
      return;
    }

    if (cameraMode === 'orbit') {
      if (selectedUnit) {
        const [ux, , uz] = selectedUnit.position;
        const rot = selectedUnit.rotationY;
        const forwardX = Math.sin(rot);
        const forwardZ = Math.cos(rot);
        desiredTarget.current.set(ux, 2.2, uz);
        desiredPos.current.set(ux + forwardX * 22, 16, uz + forwardZ * 22);
      } else {
        desiredTarget.current.set(0, 0, 0);
        desiredPos.current.set(0, 54, 76);
      }
      isAnimating.current = true;
      return;
    }

    if (cameraMode === 'street') {
      if (selectedUnit) {
        const [ux, , uz] = selectedUnit.position;
        const rot = selectedUnit.rotationY;
        const forwardX = Math.sin(rot);
        const forwardZ = Math.cos(rot);
        const dist = selectedUnit.size[2] / 2 + 11;
        desiredTarget.current.set(ux, 2.4, uz);
        desiredPos.current.set(ux + forwardX * dist, 2.1, uz + forwardZ * dist);
      } else {
        // Default street-level view at Main Entrance facing fountain
        desiredTarget.current.set(0, 2.2, 0);
        desiredPos.current.set(0, 2.1, 32);
      }
      isAnimating.current = true;
      return;
    }

    if (cameraMode === 'inside') {
      if (selectedUnit) {
        const [ux, , uz] = selectedUnit.position;
        const rot = selectedUnit.rotationY;
        const forwardX = Math.sin(rot);
        const forwardZ = Math.cos(rot);
        // Stand at storefront threshold looking inside
        const entranceDist = selectedUnit.size[2] / 2 + 3.2;
        desiredTarget.current.set(ux - forwardX * 2.5, 2.0, uz - forwardZ * 2.5);
        desiredPos.current.set(ux + forwardX * entranceDist, 2.1, uz + forwardZ * entranceDist);
      } else {
        desiredTarget.current.set(0, 2.2, 0);
        desiredPos.current.set(0, 6, 18);
      }
      isAnimating.current = true;
    }
  }, [cameraMode, selectedUnit]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;

    const step = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.15 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.15
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={3}
      maxDistance={155}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        // Stop auto-lerp immediately if user grabs the camera
        isAnimating.current = false;
      }}
    />
  );
}
