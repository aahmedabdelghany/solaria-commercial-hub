import { Building2, MapPin, ShieldCheck, Upload, Users } from 'lucide-react';
import { ShopUnit } from '../../types';

interface TopNavbarProps {
  shops: ShopUnit[];
  isAdminMode: boolean;
  hasCustomGlb: boolean;
  leadsCount: number;
  onToggleAdmin: () => void;
  onOpenLocation: () => void;
  onOpenGlbModal: () => void;
  onOpenLeadsModal: () => void;
}

export function TopNavbar({
  shops,
  isAdminMode,
  hasCustomGlb,
  leadsCount,
  onToggleAdmin,
  onOpenLocation,
  onOpenGlbModal,
  onOpenLeadsModal,
}: TopNavbarProps) {
  const available = shops.filter((s) => s.status === 'available').length;
  const reserved = shops.filter((s) => s.status === 'reserved').length;
  const sold = shops.filter((s) => s.status === 'sold').length;

  return (
    <header className="pointer-events-auto relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/85 px-4 py-2.5 backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-lg shadow-sky-500/20">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-extrabold tracking-tight text-white">
              SOLARIA MALL <span className="text-sky-400">3D</span>
            </h1>
            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300 border border-sky-500/30">
              الدور الأرضي • {shops.length} وحدة
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            منصة العرض التفاعلي والمبيعات العقارية
          </p>
        </div>
      </div>

      {/* Live Inventory Counters */}
      <div className="hidden xl:flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs">
        <div className="flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow shadow-emerald-500/50" />
          <span className="text-slate-300">متاح:</span>
          <span className="font-bold text-emerald-400">{available}</span>
        </div>
        <div className="h-4 w-px bg-slate-800" />
        <div className="flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow shadow-amber-500/50" />
          <span className="text-slate-300">محجوز:</span>
          <span className="font-bold text-amber-400">{reserved}</span>
        </div>
        <div className="h-4 w-px bg-slate-800" />
        <div className="flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow shadow-rose-500/50" />
          <span className="text-slate-300">مباع:</span>
          <span className="font-bold text-rose-400">{sold}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenLocation}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-500/60 hover:bg-slate-800"
        >
          <MapPin className="h-4 w-4 text-sky-400" />
          <span className="hidden sm:inline">موقع المشروع</span>
        </button>

        <button
          onClick={onOpenGlbModal}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            hasCustomGlb
              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-sky-500/60 hover:bg-slate-800'
          }`}
        >
          <Upload className="h-4 w-4 text-amber-400" />
          <span className="hidden sm:inline">
            {hasCustomGlb ? 'موديل GLB مخصص' : 'رفع موديل GLB'}
          </span>
        </button>

        {isAdminMode && (
          <button
            onClick={onOpenLeadsModal}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-500/50 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <Users className="h-4 w-4 text-indigo-400" />
            <span>العملاء ({leadsCount})</span>
          </button>
        )}

        <button
          onClick={onToggleAdmin}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-sm ${
            isAdminMode
              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              : 'border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>{isAdminMode ? 'وضع السيلز (مفعل)' : 'لوحة السيلز'}</span>
        </button>
      </div>
    </header>
  );
}
