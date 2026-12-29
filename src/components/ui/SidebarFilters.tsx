import { GitCompare, Heart, Search, Trees, X } from 'lucide-react';
import { AppConfig, ShopUnit, UnitCategory, UnitStatus } from '../../types';
import { calculateUnitPrice, formatEGP } from '../../data/shopsData';

interface SidebarFiltersProps {
  shops: ShopUnit[];
  filteredShops: ShopUnit[];
  config: AppConfig;
  showPrices: boolean;
  selectedId: number | null;
  searchQuery: string;
  statusFilter: UnitStatus | 'all';
  categoryFilter: UnitCategory | 'all';
  floorFilter: string;
  onlyOutdoor: boolean;
  favoriteIds: Set<number>;
  compareIds: Set<number>;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSearchChange: (q: string) => void;
  onStatusFilterChange: (s: UnitStatus | 'all') => void;
  onCategoryFilterChange: (c: UnitCategory | 'all') => void;
  onFloorFilterChange: (f: string) => void;
  onOnlyOutdoorChange: (val: boolean) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  onSelectUnit: (unit: ShopUnit) => void;
}

const STATUS_BADGE: Record<UnitStatus, { text: string; cls: string }> = {
  available: { text: 'متاح', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  reserved: { text: 'محجوز', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  sold: { text: 'مباع', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
};

export function SidebarFilters({
  shops,
  filteredShops,
  config,
  showPrices,
  selectedId,
  searchQuery,
  statusFilter,
  categoryFilter,
  floorFilter,
  onlyOutdoor,
  favoriteIds,
  compareIds,
  isOpen,
  onToggleOpen,
  onSearchChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onFloorFilterChange,
  onOnlyOutdoorChange,
  onToggleFavorite,
  onToggleCompare,
  onSelectUnit,
}: SidebarFiltersProps) {
  if (!isOpen) {
    return (
      <button
        onClick={onToggleOpen}
        className="pointer-events-auto fixed right-4 top-20 z-20 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/95 px-3.5 py-2.5 text-xs font-bold text-white shadow-xl backdrop-blur-md hover:border-sky-500"
      >
        <Search className="h-4 w-4 text-sky-400" />
        <span>تصفح الوحدات ({filteredShops.length})</span>
      </button>
    );
  }

  const currency = config.rtl ? config.currency.symbolAr : config.currency.symbolEn;

  return (
    <aside className="pointer-events-auto fixed bottom-4 right-4 top-20 z-20 flex w-72 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950/95 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-white">دليل الوحدات التجارية</h2>
          <p className="text-[11px] text-slate-400">
            عرض {filteredShops.length} من أصل {shops.length} وحدة
          </p>
        </div>
        <button
          onClick={onToggleOpen}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          title="إخفاء القائمة"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-2 border-b border-slate-800/80 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث برقم المحل (مثلاً GF-12)..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pl-3 pr-9 text-xs text-white placeholder-slate-500 outline-none focus:border-sky-500"
          />
        </div>

        {/* Status pills */}
        <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold">
          {(
            [
              ['all', 'الكل'],
              ['available', 'متاح'],
              ['reserved', 'محجوز'],
              ['sold', 'مباع'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => onStatusFilterChange(val)}
              className={`rounded-lg py-1.5 transition ${
                statusFilter === val
                  ? 'bg-sky-500 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Category + Floor + Outdoor */}
        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-1.5 py-1.5 text-slate-200 outline-none"
          >
            <option value="all">كل الأنشطة</option>
            {config.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {config.rtl ? cat.nameAr : cat.nameEn}
              </option>
            ))}
          </select>

          <select
            value={floorFilter}
            onChange={(e) => onFloorFilterChange(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-1.5 py-1.5 text-slate-200 outline-none"
          >
            <option value="all">كل الأدوار</option>
            {config.floors.map((fl) => (
              <option key={fl.id} value={fl.id}>
                {config.rtl ? fl.nameAr : fl.nameEn}
              </option>
            ))}
          </select>

          <button
            onClick={() => onOnlyOutdoorChange(!onlyOutdoor)}
            className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 font-semibold transition ${
              onlyOutdoor
                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trees className="h-3.5 w-3.5" />
            <span>بتراس</span>
          </button>
        </div>
      </div>

      {/* Units List */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {filteredShops.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            مفيش وحدات مطابقة للبحث الحالي
          </div>
        ) : (
          filteredShops.map((unit) => {
            const isSelected = unit.id === selectedId;
            const badge = STATUS_BADGE[unit.status];
            const total = calculateUnitPrice(unit);
            const isFav = favoriteIds.has(unit.id);
            const isComp = compareIds.has(unit.id);

            return (
              <div
                key={unit.id}
                onClick={() => onSelectUnit(unit)}
                className={`cursor-pointer rounded-xl border p-3 text-right transition ${
                  isSelected
                    ? 'border-sky-400 bg-sky-500/15 shadow-lg shadow-sky-500/10'
                    : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-white">{unit.code}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {unit.category === 'restaurant' ? 'مطعم' : unit.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(unit.id);
                      }}
                      className="rounded p-1 hover:bg-slate-800"
                      title="إضافة للمفضلة"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isFav ? 'fill-rose-400 text-rose-400' : 'text-slate-500'
                        }`}
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(unit.id);
                      }}
                      className="rounded p-1 hover:bg-slate-800"
                      title="إضافة للمقارنة"
                    >
                      <GitCompare
                        className={`h-3.5 w-3.5 ${isComp ? 'text-sky-400' : 'text-slate-500'}`}
                      />
                    </button>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.text}
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    داخلي: <strong className="text-slate-200">{unit.grossArea} م²</strong>
                    {unit.outdoorArea > 0 && (
                      <>
                        {' • '}تراس: <strong className="text-emerald-400">{unit.outdoorArea} م²</strong>
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center justify-between border-t border-slate-800/70 pt-1.5 text-xs">
                  <span className="truncate text-[10px] text-slate-500 max-w-[115px]">{unit.zone}</span>
                  <span className="font-bold text-sky-300">
                    {showPrices ? formatEGP(total, currency) : 'عند الطلب'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
