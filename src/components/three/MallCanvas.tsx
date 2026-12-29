import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CameraMode,
  CustomBrandingState,
  LightingPreset,
  MeasurePoint,
  ShopUnit,
} from '../../types';
import { MallEnvironment } from './MallEnvironment';
import { ShopUnitMesh } from './ShopUnitMesh';
import { CameraRig } from './CameraRig';
import { CustomGlbViewer } from './CustomGlbViewer';
import { MeasureTool3D } from './MeasureTool3D';

interface MallCanvasProps {
  shops: ShopUnit[];
  filteredIds: Set<number>;
  selectedUnit: ShopUnit | null;
  cameraMode: CameraMode;
  lighting: LightingPreset;
  showUnitLabels: boolean;
  showFootfallArrows: boolean;
  isArchVizMode: boolean;
  customBranding: CustomBrandingState;
  customGlbUrl: string | null;
  projectTitle?: string;
  statusColors?: {
    available: string;
    reserved: string;
    sold: string;
  };
  walkthroughIndex: number;
  measureMode: boolean;
  measurePoints: MeasurePoint[];
  onMeasurePick: (pt: MeasurePoint) => void;
  onCameraTelemetry?: (x: number, z: number, angleRad: number) => void;
  onSelectUnit: (unit: ShopUnit) => void;
  onGlbMeshesDetected: (names: string[]) => void;
}

export function MallCanvas({
  shops,
  filteredIds,
  selectedUnit,
  cameraMode,
  lighting,
  showUnitLabels,
  showFootfallArrows,
  isArchVizMode,
  customBranding,
  customGlbUrl,
  projectTitle,
  statusColors,
  walkthroughIndex,
  measureMode,
  measurePoints,
  onMeasurePick,
  onCameraTelemetry,
  onSelectUnit,
  onGlbMeshesDetected,
}: MallCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      camera={{ position: [0, 50, 74], fov: 44, near: 0.2, far: 450 }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <MallEnvironment
          lighting={lighting}
          showFootfallArrows={showFootfallArrows}
          isTopView={cameraMode === 'top'}
          projectTitle={projectTitle}
        />

        {customGlbUrl ? (
          <CustomGlbViewer
            url={customGlbUrl}
            shops={shops}
            selectedId={selectedUnit?.id ?? null}
            onSelect={onSelectUnit}
            onMeshesDetected={onGlbMeshesDetected}
          />
        ) : (
          <group>
            {shops.map((unit) => {
              const isVisibleInFilter = filteredIds.has(unit.id);
              if (!isVisibleInFilter && selectedUnit?.id !== unit.id) {
                return (
                  <mesh
                    key={unit.id}
                    position={[unit.position[0], unit.size[1] / 2, unit.position[2]]}
                    rotation={[0, unit.rotationY, 0]}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (measureMode) {
                        onMeasurePick({ x: e.point.x, y: e.point.y, z: e.point.z });
                        return;
                      }
                      onSelectUnit(unit);
                    }}
                  >
                    <boxGeometry args={unit.size} />
                    <meshStandardMaterial color="#334155" transparent opacity={0.18} />
                  </mesh>
                );
              }
              return (
                <ShopUnitMesh
                  key={unit.id}
                  unit={unit}
                  isSelected={selectedUnit?.id === unit.id}
                  showUnitLabels={showUnitLabels}
                  isArchVizMode={isArchVizMode}
                  customBranding={customBranding}
                  statusColors={statusColors}
                  measureMode={measureMode}
                  onMeasurePick={onMeasurePick}
                  onSelect={onSelectUnit}
                />
              );
            })}
          </group>
        )}

        <MeasureTool3D
          active={measureMode}
          points={measurePoints}
          onPickPoint={onMeasurePick}
        />

        <CameraRig
          cameraMode={cameraMode}
          selectedUnit={selectedUnit}
          walkthroughIndex={walkthroughIndex}
          onCameraTelemetry={onCameraTelemetry}
        />
      </Suspense>
    </Canvas>
  );
}
