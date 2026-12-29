import { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import { MeasurePoint } from '../../types';

interface MeasureTool3DProps {
  active: boolean;
  points: MeasurePoint[];
  onPickPoint: (pt: MeasurePoint) => void;
}

export function MeasureTool3D({ active, points, onPickPoint }: MeasureTool3DProps) {
  const distance = useMemo(() => {
    if (points.length < 2) return null;
    const [a, b] = points;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }, [points]);

  const midpoint = useMemo<[number, number, number] | null>(() => {
    if (points.length < 2) return null;
    const [a, b] = points;
    return [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.8, (a.z + b.z) / 2];
  }, [points]);

  return (
    <>
      {/* Transparent ground capture plane active only during measure mode */}
      {active && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.08, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onPickPoint({ x: e.point.x, y: e.point.y + 0.05, z: e.point.z });
          }}
        >
          <planeGeometry args={[280, 240]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {points.map((pt, idx) => (
        <mesh key={idx} position={[pt.x, pt.y + 0.15, pt.z]}>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.6} />
        </mesh>
      ))}

      {points.length >= 2 && (
        <Line
          points={[
            [points[0].x, points[0].y + 0.15, points[0].z],
            [points[1].x, points[1].y + 0.15, points[1].z],
          ]}
          color="#38bdf8"
          lineWidth={3}
          dashed
          dashScale={2}
          dashSize={0.7}
          gapSize={0.35}
        />
      )}

      {distance !== null && midpoint && (
        <Html position={midpoint} center zIndexRange={[20, 0]}>
          <div className="whitespace-nowrap rounded-full border border-amber-400 bg-slate-950/95 px-3 py-1 text-xs font-extrabold text-amber-300 shadow-xl backdrop-blur-md">
            المسافة: {distance.toFixed(2)} متر
          </div>
        </Html>
      )}
    </>
  );
}
