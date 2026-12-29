import {
  Building2,
  GitCompare,
  Heart,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppConfig, AuthSession, ShopUnit, UserRole } from '../../types';

interface TopNavbarProps {
  shops: ShopUnit[];
  config: AppConfig;
  currentRole: UserRole;
  session: AuthSession | null;
  isOnline: boolean;
  hasCustomGlb: boolean;
  compareCount: number;
  favoritesCount: number;
  onlyFavorites: boolean;
  onToggleOnlyFavorites: () => void;
  onOpenSmartMatch: () => void;
  onOpenCompare: () => void;
  onOpenLocation: () => void;
  onOpenGlbModal: () => void;
  onAdminButtonClick: () => void;
  onLogout: () => void;
}

export function TopNavbar({
  shops,
  config,
  currentRole,
  session,
  isOnline,
  hasCustomGlb,
  compareCount,
  favoritesCount,
  onlyFavorites,
  onToggleOnlyFavorites,
  onOpenSmartMatch,
  onOpenCompare,
  onOpenLocation,
  onOpenGlbModal,
  onAdminButtonClick,
  onLogout,
}: TopNavbarProps) {
  const isAuthenticated = currentRole !== 'visitor';
  const available = shops.filter((s) => s.status === 'available').length;
  const reserved = shops.filter((s) => s.status === 'reserved').length;
  const sold = shops.filter((s) => s.status === 'sold').length;

  return (
    <header className="pointer-events-auto relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/90 px-4 py-2 backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center gap-3">
        {config.logoUrl ? (
          <img
            src={config.logoUrl}
            alt={config.projectNameEn}
            className="h-10 w-10 rounded-xl border border-slate-700 object-cover"
          />
        ) : (
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${config.colors.primary}, ${config.colors.secondary})`,
            }}
          >
            <Building2 className="h-5 w-5 text-white" />
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
              {config.rtl ? config.projectNameAr : config.projectNameEn}
            </h1>
            <span className="hidden sm:inline-block rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300 border border-sky-500/30">
              {shops.length} وحدة
            </span>
            <span
              title={isOnline ? 'متصل' : 'وضع عدم الاتصال (Offline PWA)'}
              className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                isOnline ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">{config.projectNameEn}</p>
        </div>
      </div>

      {/* Live Inventory Counters */}
      <div className="hidden 2xl:flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs">
        <div className="flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: config.colors.statusAvailable }} />
          <span className="text-slate-300">متاح:</span>
          <span className="font-bold text-white">{available}</span>
        </div>
        <div className="h-4 w-px bg-slate-800" />
        <div className="flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: config.colors.statusReserved }} />
          <span className="text-slate-300">محجوز:</span>
          <span className="font-bold text-white">{reserved}</span>
        </div>
        <div className="h-4 w-px bg-slate-800" />
        <div className="flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: config.colors.statusSold }} />
          <span className="text-slate-300">مباع:</span>
          <span className="font-bold text-white">{sold}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onClick={onOpenSmartMatch}
          className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden md:inline">بحث ذكي</span>
        </button>

        <button
          onClick={onOpenCompare}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-500/60"
        >
          <GitCompare className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden md:inline">مقارنة ({compareCount})</span>
        </button>

        <button
          onClick={onToggleOnlyFavorites}
          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
            onlyFavorites
              ? 'border-rose-500 bg-rose-500/20 text-rose-300'
              : 'border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-rose-500/50'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-rose-400 text-rose-400' : 'text-rose-400'}`} />
          <span className="hidden md:inline">({favoritesCount})</span>
        </button>

        <button
          onClick={onOpenLocation}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-500/60"
        >
          <MapPin className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden lg:inline">الموقع</span>
        </button>

        {currentRole === 'developer' && (
          <button
            onClick={onOpenGlbModal}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              hasCustomGlb
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-sky-500/60'
            }`}
          >
            <Upload className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden lg:inline">{hasCustomGlb ? 'GLB مفعل' : 'رفع GLB'}</span>
          </button>
        )}

        <button
          onClick={onAdminButtonClick}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition shadow-sm ${
            currentRole === 'developer'
              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              : currentRole === 'sales'
                ? 'bg-sky-500 text-white hover:bg-sky-400'
                : 'border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700'
          }`}
        >
          {isAuthenticated ? <Settings className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          <span>
            {currentRole === 'developer'
              ? `المطور (${session?.username})`
              : currentRole === 'sales'
                ? `المبيعات (${session?.username})`
                : 'دخول الإدارة'}
          </span>
        </button>

        {isAuthenticated && (
          <button
            onClick={onLogout}
            title="تسجيل الخروج"
            className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-rose-500 hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </header>
  );
}
