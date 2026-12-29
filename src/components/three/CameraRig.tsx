import { ComponentRef, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CameraMode, ShopUnit } from '../../types';

export interface WalkthroughStop {
  id: string;
  titleAr: string;
  subtitleAr: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const WALKTHROUGH_STOPS: WalkthroughStop[] = [
  {
    id: 'gate',
    titleAr: 'المدخل الرئيسي الجنوبي',
    subtitleAr: 'البوابة الرئيسية المؤدية لساحة سولاريا على المحور المركزي',
    position: [0, 3.2, 50],
    target: [0, 3.5, 22],
  },
  {
    id: 'plaza',
    titleAr: 'ساحة النافورة الوسطى',
    subtitleAr: 'القلب الترفيهي للمول محاط بمطاعم وكافيهات البلازا',
    position: [-14, 4.0, 8],
    target: [0, 1.8, 0],
  },
  {
    id: 'north',
    titleAr: 'الممشى الشمالي (F&B)',
    subtitleAr: 'واجهة المطاعم والكافيهات بالتراسات الخارجية',
    position: [16, 3.2, -23],
    target: [-6, 2.5, -35],
  },
  {
    id: 'east',
    titleAr: 'البوليفارد الشرقي',
    subtitleAr: 'ممشى المحلات التجارية والعيادات بالواجهة الشرقية',
    position: [40, 3.5, -14],
    target: [52, 2.5, 8],
  },
  {
    id: 'west',
    titleAr: 'الجناح الغربي (West Arcade)',
    subtitleAr: 'ممر البوتيكات والخدمات بالجانب الغربي',
    position: [-40, 3.5, 14],
    target: [-52, 2.5, -8],
  },
  {
    id: 'aerial',
    titleAr: 'نظرة شاملة على المشروع',
    subtitleAr: 'إطلالة بانورامية كاملة على جميع أجنحة المول',
    position: [42, 42, 58],
    target: [0, 0, 0],
  },
];

interface CameraRigProps {
  cameraMode: CameraMode;
  selectedUnit: ShopUnit | null;
  walkthroughIndex: number;
  onCameraTelemetry?: (x: number, z: number, angleRad: number) => void;
}

export function CameraRig({
  cameraMode,
  selectedUnit,
  walkthroughIndex,
  onCameraTelemetry,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 50, 74));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const isAnimating = useRef(false);
  const lastTelemetry = useRef({ x: 0, z: 0, a: 0, t: 0 });

  useEffect(() => {
    if (cameraMode === 'top') {
      desiredPos.current.set(0, 108, 0.01);
      desiredTarget.current.set(0, 0, 0);
      isAnimating.current = true;
      return;
    }

    if (cameraMode === 'walkthrough') {
      const stop = WALKTHROUGH_STOPS[walkthroughIndex % WALKTHROUGH_STOPS.length];
      desiredPos.current.set(...stop.position);
      desiredTarget.current.set(...stop.target);
      isAnimating.current = true;
      return;
    }

    if (cameraMode === 'orbit' || cameraMode === 'spin360') {
      if (selectedUnit) {
        const [ux, , uz] = selectedUnit.position;
        const rot = selectedUnit.rotationY;
        const forwardX = Math.sin(rot);
        const forwardZ = Math.cos(rot);
        desiredTarget.current.set(ux, 2.2, uz);
        desiredPos.current.set(ux + forwardX * 22, 16, uz + forwardZ * 22);
      } else {
        desiredTarget.current.set(0, 0, 0);
        desiredPos.current.set(0, 48, 72);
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
        desiredPos.current.set(ux + forwardX * dist, 2.2, uz + forwardZ * dist);
      } else {
        desiredTarget.current.set(0, 2.2, 0);
        desiredPos.current.set(0, 2.4, 32);
      }
      isAnimating.current = true;
      return;
    }

    if (cameraMode === 'frontage') {
      if (selectedUnit) {
        const [ux, , uz] = selectedUnit.position;
        const rot = selectedUnit.rotationY;
        const forwardX = Math.sin(rot);
        const forwardZ = Math.cos(rot);
        // Stand at unit's terrace / balcony frontage looking OUT toward the plaza view!
        const standDist = selectedUnit.size[2] / 2 + 1.8;
        desiredPos.current.set(ux + forwardX * standDist, 2.3, uz + forwardZ * standDist);
        desiredTarget.current.set(ux + forwardX * 22, 2.0, uz + forwardZ * 22);
      } else {
        desiredPos.current.set(0, 2.5, 25);
        desiredTarget.current.set(0, 2.0, 0);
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
        const entranceDist = selectedUnit.size[2] / 2 + 3.2;
        desiredTarget.current.set(ux - forwardX * 2.5, 2.0, uz - forwardZ * 2.5);
        desiredPos.current.set(ux + forwardX * entranceDist, 2.1, uz + forwardZ * entranceDist);
      } else {
        desiredTarget.current.set(0, 2.2, 0);
        desiredPos.current.set(0, 6, 18);
      }
      isAnimating.current = true;
    }
  }, [cameraMode, selectedUnit, walkthroughIndex]);

  useFrame((state, delta) => {
    if (isAnimating.current && controlsRef.current) {
      const speed = cameraMode === 'walkthrough' ? 2.2 : 4.5;
      const step = Math.min(1, delta * speed);
      camera.position.lerp(desiredPos.current, step);
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.15 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.15
      ) {
        isAnimating.current = false;
      }
    }

    if (onCameraTelemetry && controlsRef.current) {
      const now = state.clock.elapsedTime;
      if (now - lastTelemetry.current.t > 0.12) {
        const dx = controlsRef.current.target.x - camera.position.x;
        const dz = controlsRef.current.target.z - camera.position.z;
        const angle = Math.atan2(dx, dz);
        const moved =
          Math.abs(camera.position.x - lastTelemetry.current.x) > 0.4 ||
          Math.abs(camera.position.z - lastTelemetry.current.z) > 0.4 ||
          Math.abs(angle - lastTelemetry.current.a) > 0.05;
        if (moved) {
          lastTelemetry.current = { x: camera.position.x, z: camera.position.z, a: angle, t: now };
          onCameraTelemetry(camera.position.x, camera.position.z, angle);
        }
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      autoRotate={cameraMode === 'spin360'}
      autoRotateSpeed={1.6}
      minDistance={3}
      maxDistance={160}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}
