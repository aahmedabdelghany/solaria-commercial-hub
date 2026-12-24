import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraMode, CustomBrandingState, LightingPreset, ShopUnit } from '../../types';
import { MallEnvironment } from './MallEnvironment';
import { ShopUnitMesh } from './ShopUnitMesh';
import { CameraRig } from './CameraRig';
import { CustomGlbViewer } from './CustomGlbViewer';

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
                // Keep subtle ghost footprint or render dimmed? Let's render only matching or dimmed shell
                return (
                  <mesh
                    key={unit.id}
                    position={[unit.position[0], unit.size[1] / 2, unit.position[2]]}
                    rotation={[0, unit.rotationY, 0]}
                    onClick={(e) => {
                      e.stopPropagation();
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
                  onSelect={onSelectUnit}
                />
              );
            })}
          </group>
        )}

        <CameraRig cameraMode={cameraMode} selectedUnit={selectedUnit} />
      </Suspense>
    </Canvas>
  );
}
