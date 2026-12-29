import { Map, X } from 'lucide-react';
import { AppConfig, ShopUnit } from '../../types';

interface MiniFloorPlanProps {
  shops: ShopUnit[];
  selectedId: number | null;
  cameraTelemetry: { x: number; z: number; angleRad: number };
  config: AppConfig;
  isOpen: boolean;
  onToggle: () => void;
  onSelectUnit: (unit: ShopUnit) => void;
}

export function MiniFloorPlan({
  shops,
  selectedId,
  cameraTelemetry,
  config,
  isOpen,
  onToggle,
  onSelectUnit,
}: MiniFloorPlanProps) {
  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="pointer-events-auto fixed left-4 top-20 z-10 flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-xs font-bold text-slate-200 shadow-xl backdrop-blur-md hover:border-sky-500"
      >
        <Map className="h-4 w-4 text-sky-400" />
        <span>خريطة 2D</span>
      </button>
    );
  }

  // World coordinates roughly span X: [-64..64], Z: [-46..46]
  const mapW = 240;
  const mapH = 172;
  const toSvgX = (wx: number) => ((wx + 66) / 132) * mapW;
  const toSvgY = (wz: number) => ((wz + 48) / 96) * mapH;

  const camX = Math.max(6, Math.min(mapW - 6, toSvgX(cameraTelemetry.x)));
  const camY = Math.max(6, Math.min(mapH - 6, toSvgY(cameraTelemetry.z)));
  const deg = (cameraTelemetry.angleRad * 180) / Math.PI;

  return (
    <div className="pointer-events-auto fixed left-4 top-20 z-10 w-64 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/92 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
          <Map className="h-3.5 w-3.5 text-sky-400" />
          <span>مخطط الدور 2D</span>
        </div>
        <button
          onClick={onToggle}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-2">
        <svg viewBox={`0 0 ${mapW} ${mapH}`} className="h-40 w-full rounded-xl bg-slate-900">
          {/* Central fountain */}
          <circle
            cx={toSvgX(0)}
            cy={toSvgY(0)}
            r={9}
            fill="#0284c7"
            fillOpacity={0.35}
            stroke="#38bdf8"
            strokeWidth={1}
          />

          {/* Units */}
          {shops.map((u) => {
            const isRotated = Math.abs(Math.abs(u.rotationY) - Math.PI / 2) < 0.2;
            const uw = (isRotated ? u.size[2] : u.size[0]) * (mapW / 132);
            const uh = (isRotated ? u.size[0] : u.size[2]) * (mapH / 96);
            const cx = toSvgX(u.position[0]);
            const cy = toSvgY(u.position[2]);
            const isSelected = u.id === selectedId;
            const fill =
              u.status === 'available'
                ? config.colors.statusAvailable
                : u.status === 'reserved'
                  ? config.colors.statusReserved
                  : config.colors.statusSold;

            return (
              <rect
                key={u.id}
                x={cx - uw / 2}
                y={cy - uh / 2}
                width={Math.max(3, uw)}
                height={Math.max(3, uh)}
                rx={1.5}
                fill={fill}
                fillOpacity={isSelected ? 1 : 0.75}
                stroke={isSelected ? '#ffffff' : '#0f172a'}
                strokeWidth={isSelected ? 1.8 : 0.5}
                className="cursor-pointer transition-opacity hover:opacity-100"
                onClick={() => onSelectUnit(u)}
              >
                <title>{`${u.code} (${u.grossArea} م²)`}</title>
              </rect>
            );
          })}

          {/* Live Camera Position + Viewing Cone */}
          <g transform={`translate(${camX}, ${camY}) rotate(${-deg})`}>
            <path d="M 0 0 L -10 18 L 10 18 Z" fill="#38bdf8" fillOpacity={0.3} />
            <circle r={3.8} fill="#38bdf8" stroke="#ffffff" strokeWidth={1.2} />
          </g>
        </svg>
        <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-slate-400">
          <span>اضغط على أي وحدة للانتقال</span>
          <span className="flex items-center gap-1 text-sky-400">
            <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
            موقع الكاميرا
          </span>
        </div>
      </div>
    </div>
  );
}
