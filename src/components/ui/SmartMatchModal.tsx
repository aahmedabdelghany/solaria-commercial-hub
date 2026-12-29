import { useMemo, useState } from 'react';
import { Sparkles, Target, X } from 'lucide-react';
import { AppConfig, ShopUnit } from '../../types';
import { calculateUnitPrice, formatEGP } from '../../data/shopsData';

interface SmartMatchModalProps {
  shops: ShopUnit[];
  config: AppConfig;
  showPrices: boolean;
  onSelectUnit: (unit: ShopUnit) => void;
  onRecordMatch: (criteriaLabel: string) => void;
  onClose: () => void;
}

export function SmartMatchModal({
  shops,
  config,
  showPrices,
  onSelectUnit,
  onRecordMatch,
  onClose,
}: SmartMatchModalProps) {
  const [maxBudgetMillion, setMaxBudgetMillion] = useState(12);
  const [minArea, setMinArea] = useState(40);
  const [maxArea, setMaxArea] = useState(120);
  const [category, setCategory] = useState<string>('all');
  const [floor, setFloor] = useState<string>('all');
  const [requireOutdoor, setRequireOutdoor] = useState(false);

  const matches = useMemo(() => {
    const budget = maxBudgetMillion * 1_000_000;
    const candidates = shops.filter((u) => {
      if (u.status === 'sold') return false;
      if (category !== 'all' && u.category !== category) return false;
      if (floor !== 'all' && u.floor !== floor) return false;
      if (requireOutdoor && u.outdoorArea <= 0) return false;
      return true;
    });

    return candidates
      .map((u) => {
        const price = calculateUnitPrice(u);
        let score = 100;

        // Budget score penalty if over budget
        if (price > budget) {
          const overPct = ((price - budget) / budget) * 100;
          score -= Math.min(55, overPct * 1.4);
        } else {
          // Slight bonus for healthy fit under budget
          score -= Math.min(10, ((budget - price) / budget) * 10);
        }

        // Area range fit
        if (u.grossArea < minArea) {
          score -= Math.min(35, ((minArea - u.grossArea) / minArea) * 60);
        } else if (u.grossArea > maxArea) {
          score -= Math.min(30, ((u.grossArea - maxArea) / maxArea) * 45);
        }

        if (u.status === 'reserved') score -= 8;

        return {
          unit: u,
          price,
          score: Math.max(15, Math.min(99, Math.round(score))),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [shops, maxBudgetMillion, minArea, maxArea, category, floor, requireOutdoor]);

  const currency = config.rtl ? config.currency.symbolAr : config.currency.symbolEn;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-white">المطابقة الذكية للوحدات (Smart Match)</h3>
              <p className="text-[11px] text-slate-400">
                حدّد ميزانيتك ومساحتك ونشاطك وهنرشحلك أنسب الوحدات مرتبة بنسبة التطابق
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Criteria */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-800 bg-slate-950/60 p-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="mb-1 flex justify-between text-slate-300">
              <span>الميزانية القصوى</span>
              <strong className="text-sky-400">{maxBudgetMillion} مليون {currency}</strong>
            </div>
            <input
              type="range"
              min={3}
              max={30}
              step={1}
              value={maxBudgetMillion}
              onChange={(e) => {
                setMaxBudgetMillion(Number(e.target.value));
                onRecordMatch(`budget:${e.target.value}M`);
              }}
              className="w-full accent-sky-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-slate-300">المساحة المطلوبة (م²)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={minArea}
                onChange={(e) => setMinArea(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                placeholder="من"
              />
              <span className="text-slate-500">-</span>
              <input
                type="number"
                value={maxArea}
                onChange={(e) => setMaxArea(Number(e.target.value) || 200)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                placeholder="إلى"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-slate-300">النشاط التجاري</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                onRecordMatch(`category:${e.target.value}`);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            >
              <option value="all">جميع الأنشطة</option>
              {config.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {config.rtl ? c.nameAr : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-slate-300">الدور</label>
            <select
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            >
              <option value="all">كل الأدوار</option>
              {config.floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {config.rtl ? f.nameAr : f.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-200">
              <input
                type="checkbox"
                checked={requireOutdoor}
                onChange={(e) => {
                  setRequireOutdoor(e.target.checked);
                  if (e.target.checked) onRecordMatch('outdoor:required');
                }}
                className="accent-emerald-500"
              />
              <span>يفضل وجود تراس خارجي</span>
            </label>
          </div>
        </div>

        {/* Ranked Recommendations */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {matches.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              لا توجد وحدات متاحة مطابقة لهذه الشروط حالياً. جرّب توسيع الميزانية أو المساحة.
            </div>
          ) : (
            matches.map(({ unit, price, score }) => (
              <div
                key={unit.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-sky-500/60"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{unit.code}</span>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                      <Target className="ml-1 inline h-3 w-3" />
                      {score}% تطابق
                    </span>
                    <span className="text-[11px] text-slate-400">{unit.zone}</span>
                  </div>
                  <div className="text-xs text-slate-300">
                    داخلي: <strong>{unit.grossArea} م²</strong>
                    {unit.outdoorArea > 0 && ` • تراس: ${unit.outdoorArea} م²`}
                    {' • '}
                    <span className="text-sky-300 font-bold">
                      {showPrices ? formatEGP(price, currency) : 'السعر عند الطلب'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{unit.view}</div>
                </div>

                <button
                  onClick={() => {
                    onSelectUnit(unit);
                    onClose();
                  }}
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white hover:bg-sky-400"
                >
                  عرض في الـ 3D
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
