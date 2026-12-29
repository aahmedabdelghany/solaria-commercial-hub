import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Eye,
  Footprints,
  Layers,
  Map,
  Moon,
  Pause,
  Play,
  RotateCw,
  Ruler,
  Sun,
  Sunset,
  Tag,
  Video,
} from 'lucide-react';
import { CameraMode, LightingPreset } from '../../types';
import { WALKTHROUGH_STOPS } from '../three/CameraRig';

interface BottomToolbarProps {
  cameraMode: CameraMode;
  lighting: LightingPreset;
  showUnitLabels: boolean;
  showFootfallArrows: boolean;
  isArchVizMode: boolean;
  hasSelectedUnit: boolean;
  measureMode: boolean;
  measurePointsCount: number;
  showMiniMap: boolean;
  walkthroughIndex: number;
  walkthroughPlaying: boolean;
  onCameraModeChange: (mode: CameraMode) => void;
  onLightingChange: (preset: LightingPreset) => void;
  onToggleLabels: () => void;
  onToggleArrows: () => void;
  onToggleArchViz: () => void;
  onToggleMeasureMode: () => void;
  onClearMeasure: () => void;
  onToggleMiniMap: () => void;
  onWalkthroughPrev: () => void;
  onWalkthroughNext: () => void;
  onWalkthroughTogglePlay: () => void;
}

export function BottomToolbar({
  cameraMode,
  lighting,
  showUnitLabels,
  showFootfallArrows,
  isArchVizMode,
  hasSelectedUnit,
  measureMode,
  measurePointsCount,
  showMiniMap,
  walkthroughIndex,
  walkthroughPlaying,
  onCameraModeChange,
  onLightingChange,
  onToggleLabels,
  onToggleArrows,
  onToggleArchViz,
  onToggleMeasureMode,
  onClearMeasure,
  onToggleMiniMap,
  onWalkthroughPrev,
  onWalkthroughNext,
  onWalkthroughTogglePlay,
}: BottomToolbarProps) {
  const activeStop = WALKTHROUGH_STOPS[walkthroughIndex % WALKTHROUGH_STOPS.length];

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2">
      {/* Walkthrough HUD Bar */}
      {cameraMode === 'walkthrough' && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-sky-500/40 bg-slate-950/92 px-4 py-2 text-xs shadow-2xl backdrop-blur-xl">
          <button
            onClick={onWalkthroughPrev}
            className="rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
            title="المحطة السابقة"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={onWalkthroughTogglePlay}
            className="rounded-lg bg-sky-500 p-1.5 text-white hover:bg-sky-400"
            title={walkthroughPlaying ? 'إيقاف مؤقت' : 'تشغيل تلقائي'}
          >
            {walkthroughPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <div className="min-w-[180px] text-center">
            <div className="font-bold text-white">
              ({walkthroughIndex + 1}/{WALKTHROUGH_STOPS.length}) {activeStop.titleAr}
            </div>
            <div className="text-[10px] text-slate-400">{activeStop.subtitleAr}</div>
          </div>
          <button
            onClick={onWalkthroughNext}
            className="rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
            title="المحطة التالية"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Measure Mode Tip */}
      {measureMode && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-amber-400/50 bg-slate-950/92 px-4 py-1.5 text-[11px] text-amber-200 shadow-lg backdrop-blur-md">
          <span>
            {measurePointsCount === 0
              ? 'اضغط نقطة البداية على الأرضية أو أي محل للقياس'
              : measurePointsCount === 1
                ? 'اضغط نقطة النهاية لحساب المسافة بالمتر'
                : 'اضغط في أي مكان لبدء قياس جديد'}
          </span>
          {measurePointsCount > 0 && (
            <button
              onClick={onClearMeasure}
              className="rounded-full bg-amber-500 px-2 py-0.5 font-bold text-slate-950"
            >
              مسح
            </button>
          )}
        </div>
      )}

      {/* Main Toolbar */}
      <div className="pointer-events-auto flex max-w-[95vw] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-800/90 bg-slate-950/90 px-2.5 py-1.5 shadow-2xl backdrop-blur-xl">
        {/* Camera Modes */}
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              ['orbit', '3D', Eye, false],
              ['top', 'مسقط', Compass, false],
              ['street', 'مشي', Footprints, false],
              ['frontage', 'الفيو', Building2, !hasSelectedUnit],
              ['inside', 'داخل', DoorOpen, !hasSelectedUnit],
              ['spin360', '360°', RotateCw, false],
              ['walkthrough', 'جولة', Video, false],
            ] as const
          ).map(([mode, label, Icon, disabled]) => (
            <button
              key={mode}
              disabled={disabled}
              onClick={() => onCameraModeChange(mode)}
              className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
                cameraMode === mode
                  ? 'bg-sky-500 text-white shadow'
                  : disabled
                    ? 'cursor-not-allowed text-slate-600'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              title={disabled ? 'اختر وحدة أولاً' : label}
            >
              <Icon className={`h-3.5 w-3.5 ${mode === 'spin360' && cameraMode === 'spin360' ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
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
              className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold transition ${
                lighting === preset
                  ? 'border border-amber-500/40 bg-amber-500/20 text-amber-300'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
              title={label}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-slate-800" />

        {/* Tools */}
        <button
          onClick={onToggleMeasureMode}
          className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
            measureMode
              ? 'border border-amber-400 bg-amber-500/20 text-amber-300'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          title="أداة قياس المسافات في الـ 3D"
        >
          <Ruler className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">قياس</span>
        </button>

        <button
          onClick={onToggleMiniMap}
          className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
            showMiniMap
              ? 'border border-sky-500/40 bg-sky-500/20 text-sky-300'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          title="خريطة الدور 2D المصغرة"
        >
          <Map className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={onToggleArchViz}
          className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
            isArchVizMode
              ? 'border border-indigo-400/50 bg-indigo-500/25 text-indigo-200'
              : 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
          }`}
          title="التبديل بين العرض المعماري الواقعي ومخطط حالات البيع"
        >
          {isArchVizMode ? <Building2 className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
          <span className="hidden lg:inline">{isArchVizMode ? 'واقعي' : 'الحالات'}</span>
        </button>

        <button
          onClick={onToggleLabels}
          className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
            showUnitLabels
              ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          title="إظهار أرقام الوحدات"
        >
          <Tag className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={onToggleArrows}
          className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
            showFootfallArrows
              ? 'border border-sky-500/40 bg-sky-500/20 text-sky-300'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          title="إظهار أسهم الحركة"
        >
          <Footprints className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
