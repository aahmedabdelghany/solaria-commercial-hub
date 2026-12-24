import { Building2, Compass, DoorOpen, Eye, Footprints, Layers, Moon, Sun, Sunset, Tag } from 'lucide-react';
import { CameraMode, LightingPreset } from '../../types';

interface BottomToolbarProps {
  cameraMode: CameraMode;
  lighting: LightingPreset;
  showUnitLabels: boolean;
  showFootfallArrows: boolean;
  isArchVizMode: boolean;
  hasSelectedUnit: boolean;
  onCameraModeChange: (mode: CameraMode) => void;
  onLightingChange: (preset: LightingPreset) => void;
  onToggleLabels: () => void;
  onToggleArrows: () => void;
  onToggleArchViz: () => void;
}

export function BottomToolbar({
  cameraMode,
  lighting,
  showUnitLabels,
  showFootfallArrows,
  isArchVizMode,
  hasSelectedUnit,
  onCameraModeChange,
  onLightingChange,
  onToggleLabels,
  onToggleArrows,
  onToggleArchViz,
}: BottomToolbarProps) {
  return (
    <div className="pointer-events-auto fixed bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-800/90 bg-slate-950/85 px-3 py-2 shadow-2xl backdrop-blur-xl">
      {/* Camera Modes */}
      <div className="flex items-center gap-1">
        {(
          [
            ['orbit', 'منظور 3D', Eye],
            ['top', 'المسقط', Compass],
            ['street', 'مشي', Footprints],
            ['inside', 'داخل المحل', DoorOpen],
          ] as const
        ).map(([mode, label, Icon]) => {
          const disabled = mode === 'inside' && !hasSelectedUnit;
          return (
            <button
              key={mode}
              disabled={disabled}
              onClick={() => onCameraModeChange(mode)}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                cameraMode === mode
                  ? 'bg-sky-500 text-white shadow'
                  : disabled
                    ? 'cursor-not-allowed text-slate-600'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              title={disabled ? 'اختر وحدة أولاً للدخول' : label}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="h-5 w-px bg-slate-800" />

      {/* Lighting */}
      <div className="flex items-center gap-1">
        {(
          [
            ['day', 'نهار', Sun],
            ['golden', 'غروب', Sunset],
            ['night', 'ليلي', Moon],
          ] as const
        ).map(([preset, label, Icon]) => (
          <button
            key={preset}
            onClick={() => onLightingChange(preset)}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
              lighting === preset
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
            title={label}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      <div className="h-5 w-px bg-slate-800" />

      {/* Helpers & View Mode */}
      <button
        onClick={onToggleArchViz}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
          isArchVizMode
            ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/50'
            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
        }`}
        title="التبديل بين العرض المعماري الواقعي ومخطط حالات البيع"
      >
        {isArchVizMode ? <Building2 className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
        <span className="hidden lg:inline">{isArchVizMode ? 'واقعي' : 'الحالات'}</span>
      </button>

      <button
        onClick={onToggleLabels}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
          showUnitLabels
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
        title="إظهار أرقام جميع الوحدات"
      >
        <Tag className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">الأرقام</span>
      </button>

      <button
        onClick={onToggleArrows}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
          showFootfallArrows
            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
        title="إظهار مسارات حركة الزوار"
      >
        <Footprints className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">الحركة</span>
      </button>
    </div>
  );
}
