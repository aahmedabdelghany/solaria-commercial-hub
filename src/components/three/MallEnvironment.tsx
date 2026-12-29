import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Text } from '@react-three/drei';
import * as THREE from 'three';
import { LightingPreset } from '../../types';
import {
  getAsphaltPaverTextures,
  getTravertineTextures,
  getWoodSlatsTextures,
} from './proceduralTextures';

interface MallEnvironmentProps {
  lighting: LightingPreset;
  showFootfallArrows: boolean;
  isTopView: boolean;
  projectTitle?: string;
}

function ArchitecturalTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Travertine architectural planter */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.56, 2.1]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.6} />
      </mesh>
      {/* Soil & low hedge */}
      <mesh position={[0, 0.58, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.14, 1.8]} />
        <meshStandardMaterial color="#14532d" roughness={0.9} />
      </mesh>
      {/* Main & secondary trunks */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.18, 2.3, 8]} />
        <meshStandardMaterial color="#573b26" roughness={0.9} />
      </mesh>
      <mesh position={[0.25, 2.2, 0.15]} rotation={[0.2, 0, -0.3]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 1.2, 6]} />
        <meshStandardMaterial color="#573b26" roughness={0.9} />
      </mesh>
      {/* Organic layered foliage clusters */}
      <mesh position={[0, 3.25, 0]} castShadow>
        <icosahedronGeometry args={[1.25, 2]} />
        <meshStandardMaterial color="#166534" roughness={0.8} />
      </mesh>
      <mesh position={[0.65, 2.95, 0.45]} castShadow>
        <icosahedronGeometry args={[0.85, 2]} />
        <meshStandardMaterial color="#15803d" roughness={0.8} />
      </mesh>
      <mesh position={[-0.55, 3.05, -0.4]} castShadow>
        <icosahedronGeometry args={[0.9, 2]} />
        <meshStandardMaterial color="#22c55e" roughness={0.82} />
      </mesh>
    </group>
  );
}

function BollardLight({
  position,
  isLit,
}: {
  position: [number, number, number];
  isLit: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.1, 0.9, 12]} />
        <meshStandardMaterial color="#1c1917" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.12, 12]} />
        <meshStandardMaterial
          color={isLit ? '#fef3c7' : '#cbd5e1'}
          emissive={isLit ? '#f59e0b' : '#000000'}
          emissiveIntensity={isLit ? 2.5 : 0}
        />
      </mesh>
    </group>
  );
}

function ArchitecturalLampPost({
  position,
  isLit,
}: {
  position: [number, number, number];
  isLit: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 2.3, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 4.6, 12]} />
        <meshStandardMaterial color="#1c1917" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Sleek modern luminaire arm */}
      <mesh position={[0, 4.6, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.12, 0.16, 16]} />
        <meshStandardMaterial color="#292524" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.06, 16]} />
        <meshStandardMaterial
          color={isLit ? '#fef3c7' : '#e2e8f0'}
          emissive={isLit ? '#fbbf24' : '#000000'}
          emissiveIntensity={isLit ? 3 : 0}
        />
      </mesh>
      {isLit && (
        <pointLight position={[0, 4.2, 0]} color="#fde68a" intensity={10} distance={16} decay={2} />
      )}
    </group>
  );
}

function PlazaBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[-0.95, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.44, 0.65]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.6} />
      </mesh>
      <mesh position={[0.95, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.44, 0.65]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.1, 0.68]} />
        <meshStandardMaterial color="#92400e" roughness={0.55} />
      </mesh>
    </group>
  );
}

function CentralFountain({ isNight }: { isNight: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const jetRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + (t % 2.4) * 0.45;
      ringRef.current.scale.set(s, s, 1);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.42 * (1 - (t % 2.4) / 2.4));
    }
    if (jetRef.current) {
      jetRef.current.scale.y = 0.92 + Math.sin(t * 5) * 0.12;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <cylinderGeometry args={[6.4, 6.6, 0.2, 48]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.38, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[5.3, 5.5, 0.45, 48]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.3} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.95, 48]} />
        <meshPhysicalMaterial
          color="#0369a1"
          roughness={0.05}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.06}
          emissive={isNight ? '#0284c7' : '#000000'}
          emissiveIntensity={isNight ? 0.6 : 0}
        />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[1.6, 1.9, 0.65, 24]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.95, 0.35, 0.55, 24]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.3} />
      </mesh>
      <mesh ref={jetRef} position={[0, 2.25, 0]}>
        <cylinderGeometry args={[0.14, 0.28, 1.5, 16]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.75}
          roughness={0.1}
          emissive="#38bdf8"
          emissiveIntensity={isNight ? 0.9 : 0.25}
        />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.95, 2.15, 48]} />
        <meshBasicMaterial color="#bae6fd" transparent opacity={0.35} />
      </mesh>
      {isNight && <pointLight position={[0, 2.2, 0]} color="#38bdf8" intensity={18} distance={22} />}
    </group>
  );
}

function UpperGalleryWing({
  position,
  size,
  rotationY = 0,
  woodTex,
  travertineTex,
}: {
  position: [number, number, number];
  size: [number, number, number];
  rotationY?: number;
  woodTex: ReturnType<typeof getWoodSlatsTextures>;
  travertineTex: ReturnType<typeof getTravertineTextures>;
}) {
  const [w, h, d] = size;
  const finCount = Math.max(4, Math.floor(w / 4.2));

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, h / 2, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d - 0.6]} />
        <meshStandardMaterial
          map={travertineTex.map}
          bumpMap={travertineTex.bumpMap}
          bumpScale={0.04}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0, h / 2 - 0.1, d / 2 - 0.35]}>
        <boxGeometry args={[w - 1.2, h - 1.1, 0.12]} />
        <meshPhysicalMaterial
          color="#0f172a"
          roughness={0.08}
          metalness={0.4}
          clearcoat={1}
          envMapIntensity={1.6}
        />
      </mesh>
      {Array.from({ length: finCount }).map((_, idx) => {
        const x = -w / 2 + 1.5 + idx * ((w - 3) / Math.max(1, finCount - 1));
        return (
          <mesh key={idx} position={[x, h / 2, d / 2 - 0.1]} castShadow>
            <boxGeometry args={[0.18, h + 0.15, 0.55]} />
            <meshStandardMaterial color="#44403c" metalness={0.85} roughness={0.25} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.15, d / 2 + 0.3]} castShadow>
        <boxGeometry args={[w + 0.6, 0.25, 1.4]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.6} />
      </mesh>
      <mesh position={[0, h + 0.2, 0]} castShadow>
        <boxGeometry args={[w + 0.8, 0.4, d + 0.5]} />
        <meshStandardMaterial color="#292524" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

function EntrancePortal({
  position,
  rotationY = 0,
  label,
  isNight,
  woodTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  label: string;
  isNight: boolean;
  woodTex: ReturnType<typeof getWoodSlatsTextures>;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[-5.8, 4.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 8.8, 2.0]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.5} />
      </mesh>
      <mesh position={[5.8, 4.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 8.8, 2.0]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.5} />
      </mesh>
      <mesh position={[-5.0, 4.4, 0.95]}>
        <boxGeometry args={[0.14, 8.8, 0.16]} />
        <meshStandardMaterial color="#78716c" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[5.0, 4.4, 0.95]}>
        <boxGeometry args={[0.14, 8.8, 0.16]} />
        <meshStandardMaterial color="#78716c" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 8.2, 0]} castShadow>
        <boxGeometry args={[13.8, 1.35, 3.8]} />
        <meshStandardMaterial color="#1c1917" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 7.48, 0]}>
        <boxGeometry args={[11.6, 0.1, 3.4]} />
        <meshStandardMaterial map={woodTex.map} roughness={0.6} />
      </mesh>
      <mesh position={[0, 7.55, 1.92]}>
        <boxGeometry args={[13.2, 0.12, 0.08]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={isNight ? 2.2 : 0.6}
        />
      </mesh>
      <Suspense fallback={null}>
        <Text
          position={[0, 8.25, 1.95]}
          fontSize={0.85}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.14}
        >
          {label}
        </Text>
      </Suspense>
    </group>
  );
}

function FootfallArrow({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = 0.09 + Math.sin(clock.getElapsedTime() * 3) * 0.04;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.75, 1.6, 3]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

export function MallEnvironment({
  lighting,
  showFootfallArrows,
  isTopView,
  projectTitle = 'SOLARIA MALL',
}: MallEnvironmentProps) {
  const isNight = lighting === 'night';
  const isGolden = lighting === 'golden';
  const lampsLit = isNight || isGolden;

  const travertineTex = useMemo(() => getTravertineTextures(18, 12), []);
  const woodTex = useMemo(() => getWoodSlatsTextures(6, 2), []);
  const asphaltTex = useMemo(() => getAsphaltPaverTextures(24, 20), []);

  const bgColor = isNight ? '#070b17' : isGolden ? '#2a1f2d' : '#bae6fd';
  const sunColor = isNight ? '#93c5fd' : isGolden ? '#fdba74' : '#fffbeb';
  const sunIntensity = isNight ? 0.5 : isGolden ? 1.85 : 2.25;
  const sunPos: [number, number, number] = isNight
    ? [-35, 45, -30]
    : isGolden
      ? [70, 20, 48]
      : [48, 78, 44];

  const treeCoords: [number, number, number][] = [
    [-24, 0, -24],
    [0, 0, -24],
    [24, 0, -24],
    [-24, 0, 24],
    [24, 0, 24],
    [-42, 0, -14],
    [-42, 0, 14],
    [42, 0, -14],
    [42, 0, 14],
    [-12, 0, 0],
    [12, 0, 0],
  ];

  const lampCoords: [number, number, number][] = [
    [-34, 0, -24],
    [34, 0, -24],
    [-34, 0, 24],
    [34, 0, 24],
    [-16, 0, -4.5],
    [16, 0, -4.5],
    [-16, 0, 4.5],
    [16, 0, 4.5],
  ];

  const bollardCoords: [number, number, number][] = [
    [-8.5, 0, 34],
    [8.5, 0, 34],
    [-8.5, 0, 27],
    [8.5, 0, 27],
    [-32, 0, 0],
    [32, 0, 0],
  ];

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 130, 310]} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isNight ? 0.5 : 2.2}
          color={isNight ? '#1e3a8a' : '#e0f2fe'}
          position={[0, 25, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isGolden ? 2.5 : 1.4}
          color={isGolden ? '#fb923c' : '#ffffff'}
          position={[30, 10, 30]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[25, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#bae6fd"
          position={[-30, 8, -25]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[25, 10, 1]}
        />
      </Environment>

      <ambientLight intensity={isNight ? 0.28 : 0.45} color={isNight ? '#93c5fd' : '#ffffff'} />
      <hemisphereLight
        args={[isNight ? '#1e3a8a' : '#e0f2fe', isNight ? '#0f172a' : '#78716c', isNight ? 0.35 : 0.6]}
      />
      <directionalLight
        position={sunPos}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={5}
        shadow-camera-far={220}
        shadow-camera-left={-78}
        shadow-camera-right={78}
        shadow-camera-top={64}
        shadow-camera-bottom={-64}
        shadow-bias={-0.0004}
      />

      <ContactShadows
        position={[0, 0.02, 0]}
        opacity={isNight ? 0.25 : 0.35}
        scale={145}
        blur={1.8}
        far={12}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} receiveShadow>
        <planeGeometry args={[320, 280]} />
        <meshStandardMaterial
          map={asphaltTex.map}
          bumpMap={asphaltTex.bumpMap}
          bumpScale={0.03}
          color={isNight ? '#334155' : '#94a3b8'}
          roughness={0.92}
        />
      </mesh>

      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[128, 0.16, 92]} />
        <meshStandardMaterial
          map={travertineTex.map}
          bumpMap={travertineTex.bumpMap}
          bumpScale={0.03}
          color={isNight ? '#64748b' : '#ffffff'}
          roughness={0.55}
        />
      </mesh>

      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[84, 0.02, 52]} />
        <meshStandardMaterial
          map={travertineTex.map}
          color={isNight ? '#475569' : '#f5f5f4'}
          roughness={0.4}
        />
      </mesh>

      <mesh position={[0, 0.03, 50]} receiveShadow>
        <boxGeometry args={[15, 0.05, 20]} />
        <meshStandardMaterial color={isNight ? '#334155' : '#d6d3d1'} roughness={0.65} />
      </mesh>

      {!isTopView && (
        <group position={[0, 5.4, 0]}>
          <UpperGalleryWing
            position={[0, 0, -36.5]}
            size={[98, 4.2, 8.8]}
            rotationY={0}
            woodTex={woodTex}
            travertineTex={travertineTex}
          />
          <UpperGalleryWing
            position={[-27, 0, 36.5]}
            size={[42, 4.2, 8.8]}
            rotationY={Math.PI}
            woodTex={woodTex}
            travertineTex={travertineTex}
          />
          <UpperGalleryWing
            position={[27, 0, 36.5]}
            size={[42, 4.2, 8.8]}
            rotationY={Math.PI}
            woodTex={woodTex}
            travertineTex={travertineTex}
          />
          <UpperGalleryWing
            position={[-54.5, 0, 0]}
            size={[52, 4.2, 8.4]}
            rotationY={Math.PI / 2}
            woodTex={woodTex}
            travertineTex={travertineTex}
          />
          <UpperGalleryWing
            position={[54.5, 0, 0]}
            size={[52, 4.2, 8.4]}
            rotationY={-Math.PI / 2}
            woodTex={woodTex}
            travertineTex={travertineTex}
          />
        </group>
      )}

      <CentralFountain isNight={isNight} />

      <EntrancePortal
        position={[0, 0, 38.5]}
        rotationY={0}
        label={projectTitle}
        isNight={isNight}
        woodTex={woodTex}
      />

      <EntrancePortal
        position={[-53, 0, -29.5]}
        rotationY={Math.PI / 2}
        label="WEST GATE"
        isNight={isNight}
        woodTex={woodTex}
      />
      <EntrancePortal
        position={[53, 0, -29.5]}
        rotationY={-Math.PI / 2}
        label="EAST GATE"
        isNight={isNight}
        woodTex={woodTex}
      />

      {treeCoords.map((pos, i) => (
        <ArchitecturalTree key={`tree-${i}`} position={pos} />
      ))}

      <PlazaBench position={[-10, 0, -4.5]} rotationY={0} />
      <PlazaBench position={[10, 0, -4.5]} rotationY={0} />
      <PlazaBench position={[-10, 0, 4.5]} rotationY={Math.PI} />
      <PlazaBench position={[10, 0, 4.5]} rotationY={Math.PI} />

      {lampCoords.map((pos, i) => (
        <ArchitecturalLampPost key={`lamp-${i}`} position={pos} isLit={lampsLit} />
      ))}
      {bollardCoords.map((pos, i) => (
        <BollardLight key={`bollard-${i}`} position={pos} isLit={lampsLit} />
      ))}

      {showFootfallArrows && (
        <>
          <FootfallArrow position={[0, 0, 33]} rotationY={Math.PI} />
          <FootfallArrow position={[0, 0, 25]} rotationY={Math.PI} />
          <FootfallArrow position={[-22, 0, 0]} rotationY={-Math.PI / 2} />
          <FootfallArrow position={[22, 0, 0]} rotationY={Math.PI / 2} />
          <FootfallArrow position={[0, 0, -24]} rotationY={0} />
        </>
      )}
    </>
  );
}
