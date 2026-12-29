import { Suspense, useMemo, useState } from 'react';
import { Html, Text } from '@react-three/drei';
import { CustomBrandingState, MeasurePoint, ShopUnit, StorefrontTheme } from '../../types';
import { getTravertineTextures, getWoodSlatsTextures } from './proceduralTextures';

interface ShopUnitMeshProps {
  unit: ShopUnit;
  isSelected: boolean;
  showUnitLabels: boolean;
  isArchVizMode: boolean;
  customBranding: CustomBrandingState;
  statusColors?: {
    available: string;
    reserved: string;
    sold: string;
  };
  measureMode?: boolean;
  onMeasurePick?: (pt: MeasurePoint) => void;
  onSelect: (unit: ShopUnit) => void;
}

const STATUS_COLORS = {
  available: {
    base: '#10b981',
    emissive: '#059669',
    label: 'متاح',
  },
  reserved: {
    base: '#f59e0b',
    emissive: '#d97706',
    label: 'محجوز',
  },
  sold: {
    base: '#f43f5e',
    emissive: '#be123c',
    label: 'مباع',
  },
};

const THEME_PALETTES: Record<
  StorefrontTheme,
  { floor: string; backWall: string; light: string; accent: string }
> = {
  modern: { floor: '#e7e5e4', backWall: '#f8fafc', light: '#fff7ed', accent: '#0284c7' },
  cafe: { floor: '#451a03', backWall: '#78350f', light: '#fde68a', accent: '#d97706' },
  luxury: { floor: '#18181b', backWall: '#27272a', light: '#fef08a', accent: '#eab308' },
  medical: { floor: '#f0fdfa', backWall: '#ccfbf1', light: '#e0f2fe', accent: '#0d9488' },
};

function RealisticInterior({
  width,
  depth,
  height,
  theme,
  isDetailed,
}: {
  width: number;
  depth: number;
  height: number;
  theme: StorefrontTheme;
  isDetailed: boolean;
}) {
  const palette = THEME_PALETTES[theme];
  const innerW = Math.max(2.4, width - 0.7);
  const innerD = Math.max(3.5, depth - 0.8);

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[innerW, 0.08, innerD]} />
        <meshStandardMaterial color={palette.floor} roughness={0.22} metalness={0.08} />
      </mesh>
      <mesh position={[0, (height - 0.6) / 2, -innerD / 2 + 0.25]}>
        <boxGeometry args={[innerW * 0.86, height - 1.1, 0.14]} />
        <meshStandardMaterial color={palette.backWall} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.56, -innerD * 0.15]} castShadow>
        <boxGeometry args={[Math.min(3.2, innerW * 0.62), 1.02, 0.72]} />
        <meshStandardMaterial color={palette.accent} roughness={0.3} metalness={0.18} />
      </mesh>
      <mesh position={[0, 1.09, -innerD * 0.15]}>
        <boxGeometry args={[Math.min(3.3, innerW * 0.64), 0.06, 0.78]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.15} />
      </mesh>
      <mesh position={[-innerW / 2 + 0.35, 1.2, 0.1]}>
        <boxGeometry args={[0.38, 2.2, innerD * 0.6]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.4} />
      </mesh>
      <mesh position={[innerW / 2 - 0.35, 1.2, 0.1]}>
        <boxGeometry args={[0.38, 2.2, innerD * 0.6]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.4} />
      </mesh>
      {/* Warm Ceiling Recessed Linear Strip & Spotlights */}
      <mesh position={[0, height - 0.7, 0]}>
        <boxGeometry args={[innerW * 0.65, 0.06, 0.18]} />
        <meshStandardMaterial
          color={palette.light}
          emissive={palette.light}
          emissiveIntensity={isDetailed ? 2.4 : 1.2}
        />
      </mesh>
      {/* Backlit Feature Wall Sign / Menu Board */}
      <mesh position={[0, 2.35, -innerD / 2 + 0.34]}>
        <boxGeometry args={[Math.min(2.6, innerW * 0.55), 0.95, 0.06]} />
        <meshStandardMaterial
          color={palette.accent}
          emissive={palette.accent}
          emissiveIntensity={0.45}
          roughness={0.2}
        />
      </mesh>
      {/* Merchandise / Decor Cubes on Left & Right Shelves */}
      {[-0.9, 0, 0.9].map((zOff, idx) => (
        <group key={idx}>
          <mesh position={[-innerW / 2 + 0.36, 1.1 + (idx % 2) * 0.45, zOff]}>
            <boxGeometry args={[0.28, 0.28, 0.45]} />
            <meshStandardMaterial color={idx === 1 ? palette.accent : '#f59e0b'} roughness={0.4} />
          </mesh>
          <mesh position={[innerW / 2 - 0.36, 1.3 - (idx % 2) * 0.35, zOff]}>
            <boxGeometry args={[0.28, 0.28, 0.45]} />
            <meshStandardMaterial color={idx === 0 ? palette.accent : '#e2e8f0'} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {isDetailed && (
        <>
          <mesh position={[-0.75, height - 1.55, -innerD * 0.15]}>
            <cylinderGeometry args={[0.16, 0.24, 0.22, 12]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0.75, height - 1.55, -innerD * 0.15]}>
            <cylinderGeometry args={[0.16, 0.24, 0.22, 12]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.45, innerD * 0.18]} castShadow>
            <boxGeometry args={[1.3, 0.85, 0.9]} />
            <meshStandardMaterial color="#292524" roughness={0.35} metalness={0.2} />
          </mesh>
          <pointLight
            position={[0, height - 1.1, 0]}
            color={palette.light}
            intensity={15}
            distance={11}
            decay={2}
          />
        </>
      )}
    </group>
  );
}

function BistroTableSet({
  position,
  umbrellaColor,
}: {
  position: [number, number, number];
  umbrellaColor: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.05, 16]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.72, 8]} />
        <meshStandardMaterial color="#1c1917" metalness={0.8} roughness={0.3} />
      </mesh>
      {[-0.65, 0.65].map((cx, i) => (
        <group key={i} position={[cx, 0, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.36, 0.06, 0.36]} />
            <meshStandardMaterial color="#78350f" roughness={0.6} />
          </mesh>
          <mesh position={[cx > 0 ? 0.15 : -0.15, 0.64, 0]}>
            <boxGeometry args={[0.05, 0.42, 0.36]} />
            <meshStandardMaterial color="#78350f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[0.3, 0.4, 0.3]} />
            <meshStandardMaterial color="#292524" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 2.5, 8]} />
        <meshStandardMaterial color="#44403c" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.48, 0]} castShadow>
        <coneGeometry args={[1.25, 0.42, 8]} />
        <meshStandardMaterial color={umbrellaColor} roughness={0.65} />
      </mesh>
    </group>
  );
}

function RealisticOutdoorDeck({
  width,
  depth,
  outdoorArea,
  showSeating,
  umbrellaColor,
  woodTex,
}: {
  width: number;
  depth: number;
  outdoorArea: number;
  showSeating: boolean;
  umbrellaColor: string;
  woodTex: ReturnType<typeof getWoodSlatsTextures>;
}) {
  const deckDepth = Math.min(6.4, Math.max(2.3, outdoorArea / Math.max(3.5, width)));
  const zPos = depth / 2 + deckDepth / 2 + 0.2;

  return (
    <group position={[0, 0, zPos]}>
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
        <boxGeometry args={[width - 0.15, 0.12, deckDepth]} />
        <meshStandardMaterial map={woodTex.map} bumpMap={woodTex.bumpMap} bumpScale={0.02} roughness={0.7} />
      </mesh>
      <mesh position={[-width * 0.32, 0.34, deckDepth / 2 - 0.18]} castShadow>
        <boxGeometry args={[width * 0.3, 0.48, 0.32]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.6} />
      </mesh>
      <mesh position={[-width * 0.32, 0.65, deckDepth / 2 - 0.18]}>
        <boxGeometry args={[width * 0.28, 0.26, 0.26]} />
        <meshStandardMaterial color="#15803d" roughness={0.85} />
      </mesh>
      <mesh position={[width * 0.32, 0.34, deckDepth / 2 - 0.18]} castShadow>
        <boxGeometry args={[width * 0.3, 0.48, 0.32]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.6} />
      </mesh>
      <mesh position={[width * 0.32, 0.65, deckDepth / 2 - 0.18]}>
        <boxGeometry args={[width * 0.28, 0.26, 0.26]} />
        <meshStandardMaterial color="#15803d" roughness={0.85} />
      </mesh>

      {showSeating && (
        <>
          <BistroTableSet position={[-width * 0.22, 0.12, 0]} umbrellaColor={umbrellaColor} />
          {width >= 5.2 && (
            <BistroTableSet position={[width * 0.22, 0.12, 0]} umbrellaColor={umbrellaColor} />
          )}
        </>
      )}
    </group>
  );
}

export function ShopUnitMesh({
  unit,
  isSelected,
  showUnitLabels,
  isArchVizMode,
  customBranding,
  statusColors,
  measureMode,
  onMeasurePick,
  onSelect,
}: ShopUnitMeshProps) {
  const [hovered, setHovered] = useState(false);
  const travertineTex = useMemo(() => getTravertineTextures(3, 2), []);
  const woodTex = useMemo(() => getWoodSlatsTextures(3, 1), []);

  const [w, h, d] = unit.size;
  const baseColor =
    unit.status === 'available'
      ? statusColors?.available || STATUS_COLORS.available.base
      : unit.status === 'reserved'
        ? statusColors?.reserved || STATUS_COLORS.reserved.base
        : statusColors?.sold || STATUS_COLORS.sold.base;
  const statusStyle = {
    ...STATUS_COLORS[unit.status],
    base: baseColor,
  };
  const isHighlighted = isSelected || hovered;

  const brandLabel =
    isSelected && customBranding.brandName.trim()
      ? customBranding.brandName.trim()
      : unit.category === 'restaurant'
        ? `${unit.code} • CAFE & DINING`
        : `${unit.code} • RETAIL`;

  const fasciaColor = isSelected ? customBranding.signColor : '#1c1917';
  const defaultTheme: StorefrontTheme = unit.category === 'restaurant' ? 'cafe' : 'modern';
  const activeTheme = isSelected ? customBranding.theme : defaultTheme;
  const usePlanOverlay = !isArchVizMode;

  return (
    <group
      position={[unit.position[0], 0, unit.position[2]]}
      rotation={[0, unit.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (measureMode && onMeasurePick) {
          onMeasurePick({ x: e.point.x, y: e.point.y, z: e.point.z });
          return;
        }
        onSelect(unit);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, h / 2, -d / 2 + 0.16]} castShadow receiveShadow>
        <boxGeometry args={[w, h, 0.32]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.65} />
      </mesh>

      <mesh position={[-w / 2 + 0.16, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, h, d]} />
        <meshStandardMaterial
          map={travertineTex.map}
          bumpMap={travertineTex.bumpMap}
          bumpScale={0.03}
          color={isHighlighted ? '#fef3c7' : '#ffffff'}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[w / 2 - 0.16, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, h, d]} />
        <meshStandardMaterial
          map={travertineTex.map}
          bumpMap={travertineTex.bumpMap}
          bumpScale={0.03}
          color={isHighlighted ? '#fef3c7' : '#ffffff'}
          roughness={0.55}
        />
      </mesh>

      <mesh position={[0, h - 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.08, 0.4, d + 0.12]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.6} />
      </mesh>
      {/* Recessed Roof Terrace / Skylight & MEP Louver Screen */}
      <mesh position={[0, h + 0.06, 0]} receiveShadow>
        <boxGeometry args={[w - 0.45, 0.12, d - 0.45]} />
        <meshStandardMaterial color="#a8a29e" roughness={0.85} />
      </mesh>
      <mesh position={[0, h + 0.14, 0.6]}>
        <boxGeometry args={[w * 0.48, 0.14, d * 0.32]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          roughness={0.08}
          metalness={0.2}
          clearcoat={1}
          envMapIntensity={1.6}
        />
      </mesh>
      <mesh position={[w * 0.22, h + 0.26, -d * 0.22]} castShadow>
        <boxGeometry args={[w * 0.26, 0.32, d * 0.22]} />
        <meshStandardMaterial color="#57534e" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Parapet Coping Frame */}
      <mesh position={[0, h + 0.12, d / 2 - 0.08]} castShadow>
        <boxGeometry args={[w + 0.1, 0.26, 0.22]} />
        <meshStandardMaterial color="#292524" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, h + 0.12, -d / 2 + 0.08]} castShadow>
        <boxGeometry args={[w + 0.1, 0.26, 0.22]} />
        <meshStandardMaterial color="#292524" metalness={0.45} roughness={0.4} />
      </mesh>

      {usePlanOverlay ? (
        <mesh position={[0, h + 0.3, 0]}>
          <boxGeometry args={[w - 0.2, 0.1, d - 0.2]} />
          <meshStandardMaterial
            color={isSelected ? '#38bdf8' : statusStyle.base}
            emissive={isSelected ? '#0284c7' : statusStyle.emissive}
            emissiveIntensity={isHighlighted ? 1.1 : 0.45}
            roughness={0.3}
          />
        </mesh>
      ) : (
        <mesh position={[0, h - 1.16, d / 2 + 1.18]}>
          <boxGeometry args={[w - 0.3, 0.05, 0.05]} />
          <meshStandardMaterial
            color={isSelected ? '#38bdf8' : statusStyle.base}
            emissive={isSelected ? '#38bdf8' : statusStyle.base}
            emissiveIntensity={isHighlighted ? 1.6 : 0.75}
          />
        </mesh>
      )}

      <mesh position={[0, h - 1.1, d / 2 + 0.58]} castShadow>
        <boxGeometry args={[w + 0.06, 0.18, 1.25]} />
        <meshStandardMaterial color="#1c1917" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, h - 1.18, d / 2 + 0.55]}>
        <boxGeometry args={[w - 0.15, 0.05, 1.1]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.6} />
      </mesh>

      <mesh position={[0, 0.08, d / 2 - 0.06]}>
        <boxGeometry args={[w - 0.4, 0.16, 0.14]} />
        <meshStandardMaterial color="#1c1917" metalness={0.85} roughness={0.25} />
      </mesh>
      {[-0.95, 0.95].map((mx, idx) => (
        <mesh key={idx} position={[mx, (h - 1.1) / 2, d / 2 - 0.05]}>
          <boxGeometry args={[0.07, h - 1.15, 0.12]} />
          <meshStandardMaterial color="#1c1917" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 2.55, d / 2 - 0.05]}>
        <boxGeometry args={[w - 0.45, 0.08, 0.12]} />
        <meshStandardMaterial color="#1c1917" metalness={0.85} roughness={0.25} />
      </mesh>
      {[-0.14, 0.14].map((hx, idx) => (
        <mesh key={idx} position={[hx, 1.25, d / 2 + 0.03]}>
          <cylinderGeometry args={[0.02, 0.02, 0.85, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}

      <mesh position={[0, (h - 1.1) / 2, d / 2 - 0.07]}>
        <boxGeometry args={[w - 0.5, h - 1.2, 0.04]} />
        <meshPhysicalMaterial
          color={usePlanOverlay ? (isSelected ? '#7dd3fc' : statusStyle.base) : '#e0f2fe'}
          transparent
          opacity={usePlanOverlay ? 0.52 : isSelected ? 0.24 : 0.32}
          roughness={0.05}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.8}
        />
      </mesh>

      <mesh position={[0, h - 0.62, d / 2 + 0.06]} castShadow>
        <boxGeometry args={[w - 0.16, 0.72, 0.16]} />
        <meshStandardMaterial
          color={fasciaColor}
          emissive={isSelected ? customBranding.signColor : '#000000'}
          emissiveIntensity={isSelected ? 0.35 : 0}
          metalness={0.45}
          roughness={0.32}
        />
      </mesh>

      <Suspense fallback={null}>
        <Text
          position={[0, h - 0.62, d / 2 + 0.16]}
          fontSize={Math.min(0.36, w * 0.082)}
          maxWidth={w - 0.55}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.06}
        >
          {brandLabel}
        </Text>
      </Suspense>

      {(isSelected ? customBranding.showInteriorFitout : true) && (
        <RealisticInterior
          width={w}
          depth={d}
          height={h}
          theme={activeTheme}
          isDetailed={isSelected}
        />
      )}

      {unit.outdoorArea > 0 && (
        <RealisticOutdoorDeck
          width={w}
          depth={d}
          outdoorArea={unit.outdoorArea}
          showSeating={isSelected ? customBranding.showOutdoorSeating : unit.category === 'restaurant'}
          umbrellaColor={isSelected ? customBranding.signColor : '#f5f5f4'}
          woodTex={woodTex}
        />
      )}

      {isHighlighted && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.55, Math.max(w, d) * 0.62, 32]} />
          <meshBasicMaterial color={isSelected ? '#38bdf8' : '#fbbf24'} transparent opacity={0.85} />
        </mesh>
      )}

      {(hovered || isSelected || showUnitLabels) && (
        <Html position={[0, h + 1.1, 0]} center distanceFactor={55} zIndexRange={[10, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect(unit);
            }}
            className={`flex cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold shadow-lg backdrop-blur-md transition-transform ${
              isSelected
                ? 'scale-110 bg-sky-500 text-white ring-2 ring-white'
                : hovered
                  ? 'scale-105 bg-slate-900/95 text-white ring-1 ring-amber-400'
                  : 'border border-slate-700/80 bg-slate-950/85 text-slate-100'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: statusStyle.base }} />
            <span>{unit.code}</span>
            <span className="opacity-50">|</span>
            <span>{unit.grossArea}م²</span>
          </div>
        </Html>
      )}
    </group>
  );
}
