import { useState } from 'react';
import {
  Calculator,
  DoorOpen,
  Eye,
  Maximize2,
  Paintbrush,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import {
  CameraMode,
  CustomBrandingState,
  ShopUnit,
  StorefrontTheme,
  UnitStatus,
} from '../../types';
import { calculateUnitPrice, formatEGP } from '../../data/shopsData';

interface UnitDetailsDrawerProps {
  unit: ShopUnit | null;
  isAdminMode: boolean;
  customBranding: CustomBrandingState;
  onClose: () => void;
  onBrandingChange: (next: CustomBrandingState) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  onUpdateUnitStatus: (id: number, status: UnitStatus) => void;
  onUpdateUnitPrice: (id: number, pricePerSqm: number) => void;
  onOpenInquiry: () => void;
}

const SIGN_COLORS = ['#0284c7', '#d97706', '#059669', '#7c3aed', '#be123c', '#18181b'];

export function UnitDetailsDrawer({
  unit,
  isAdminMode,
  customBranding,
  onClose,
  onBrandingChange,
  onCameraModeChange,
  onUpdateUnitStatus,
  onUpdateUnitPrice,
  onOpenInquiry,
}: UnitDetailsDrawerProps) {
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [years, setYears] = useState(5);

  if (!unit) return null;

  const totalPrice = calculateUnitPrice(unit);
  const downPayment = (totalPrice * downPaymentPct) / 100;
  const remaining = totalPrice - downPayment;
  const quarterlyInstallment = remaining / (years * 4);

  const statusLabels: Record<UnitStatus, { label: string; cls: string }> = {
    available: { label: 'متاح للبيع', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
    reserved: { label: 'محجوز مبدئياً', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    sold: { label: 'تم البيع', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
  };

  return (
    <aside className="pointer-events-auto fixed bottom-4 left-4 top-20 z-20 flex w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950/95 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-800/80 bg-gradient-to-l from-slate-900 to-slate-950 p-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-extrabold text-white">وحدة {unit.code}</h2>
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusLabels[unit.status].cls}`}>
              {statusLabels[unit.status].label}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">{unit.zone}</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Quick Camera Inspection Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onCameraModeChange('street')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 py-2 text-xs font-bold text-sky-300 transition hover:bg-sky-500/25"
          >
            <Eye className="h-4 w-4" />
            <span>عاين الواجهة</span>
          </button>
          <button
            onClick={() => {
              onBrandingChange({ ...customBranding, showInteriorFitout: true });
              onCameraModeChange('inside');
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 py-2 text-xs font-bold text-indigo-300 transition hover:bg-indigo-500/25"
          >
            <DoorOpen className="h-4 w-4" />
            <span>ادخل جوه المحل</span>
          </button>
        </div>

        {/* Specs Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
              <span>المساحة الداخلية</span>
            </div>
            <div className="mt-1 text-base font-extrabold text-white">{unit.grossArea} م²</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Trees className="h-3.5 w-3.5 text-emerald-400" />
              <span>مساحة التراس</span>
            </div>
            <div className="mt-1 text-base font-extrabold text-emerald-400">
              {unit.outdoorArea > 0 ? `${unit.outdoorArea} م²` : 'بدون تراس'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[11px] text-slate-400">ارتفاع السقف</div>
            <div className="mt-1 text-sm font-bold text-slate-100">{unit.ceilingHeight} متر</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[11px] text-slate-400">سعر المتر الداخلي</div>
            <div className="mt-1 text-sm font-bold text-sky-300">{formatEGP(unit.pricePerSqm)}</div>
          </div>
        </div>

        {/* Total Price Highlight */}
        <div className="rounded-xl border border-sky-500/30 bg-gradient-to-l from-sky-500/15 to-indigo-500/10 p-3.5">
          <div className="text-xs text-slate-300">السعر الإجمالي للوحدة</div>
          <div className="mt-1 text-2xl font-black text-white">{formatEGP(totalPrice)}</div>
        </div>

        {/* Storefront Customizer ("الحنكشة التسويقية") */}
        <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Sparkles className="h-4 w-4" />
            <span>جرّب براندك وديكور محلك في الـ 3D</span>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">اسم البراند على اليافطة</label>
            <input
              type="text"
              maxLength={22}
              value={customBranding.brandName}
              onChange={(e) =>
                onBrandingChange({ ...customBranding, brandName: e.target.value })
              }
              placeholder="اكتب اسم مشروعك (مثلاً: CAFE ROAST)"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] text-slate-400">
              <Paintbrush className="h-3 w-3" />
              <span>لون اليافطة والإضاءة</span>
            </label>
            <div className="flex items-center gap-2">
              {SIGN_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => onBrandingChange({ ...customBranding, signColor: c })}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    customBranding.signColor === c ? 'scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">تصميم الديكور الداخلي</label>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {(
                [
                  ['modern', 'مودرن ريتيل'],
                  ['cafe', 'كافيه / مطعم'],
                  ['luxury', 'بوتيك فاخر'],
                  ['medical', 'عيادة / صيدلية'],
                ] as [StorefrontTheme, string][]
              ).map(([themeKey, label]) => (
                <button
                  key={themeKey}
                  onClick={() =>
                    onBrandingChange({
                      ...customBranding,
                      theme: themeKey,
                      showInteriorFitout: true,
                    })
                  }
                  className={`rounded-lg border py-1.5 font-semibold transition ${
                    customBranding.theme === themeKey
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={customBranding.showInteriorFitout}
                onChange={(e) =>
                  onBrandingChange({ ...customBranding, showInteriorFitout: e.target.checked })
                }
                className="rounded accent-amber-500"
              />
              <span>إظهار التشطيب الداخلي</span>
            </label>

            {unit.outdoorArea > 0 && (
              <label className="flex cursor-pointer items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={customBranding.showOutdoorSeating}
                  onChange={(e) =>
                    onBrandingChange({ ...customBranding, showOutdoorSeating: e.target.checked })
                  }
                  className="rounded accent-emerald-500"
                />
                <span>فرش التراس</span>
              </label>
            )}
          </div>
        </div>

        {/* Payment Plan Calculator */}
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <Calculator className="h-4 w-4 text-sky-400" />
            <span>حاسبة أنظمة السداد</span>
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>المقدم ({downPaymentPct}%)</span>
              <span className="font-bold text-white">{formatEGP(downPayment)}</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={5}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="mt-1 w-full accent-sky-500"
            />
          </div>

          <div className="flex items-center justify-between gap-1 text-[11px]">
            <span className="text-slate-400">مدة التقسيط:</span>
            <div className="flex gap-1">
              {[3, 4, 5, 6, 7].map((y) => (
                <button
                  key={y}
                  onClick={() => setYears(y)}
                  className={`rounded-md px-2 py-1 font-bold transition ${
                    years === y ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {y}س
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-xs">
            <span className="text-slate-400">القسط الربع سنوي ({years * 4} قسط):</span>
            <span className="font-extrabold text-emerald-400">
              {formatEGP(Math.round(quarterlyInstallment))}
            </span>
          </div>
        </div>

        {/* Admin Controls */}
        {isAdminMode && (
          <div className="space-y-3 rounded-xl border border-amber-500/50 bg-amber-950/25 p-3.5">
            <div className="text-xs font-extrabold text-amber-300">تحكم السيلز (Live Update)</div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
              {(
                [
                  ['available', 'متاح'],
                  ['reserved', 'محجوز'],
                  ['sold', 'مباع'],
                ] as [UnitStatus, string][]
              ).map(([st, label]) => (
                <button
                  key={st}
                  onClick={() => onUpdateUnitStatus(unit.id, st)}
                  className={`rounded-lg py-1.5 transition ${
                    unit.status === st
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">تعديل سعر المتر (ج.م)</label>
              <input
                type="number"
                step={1000}
                value={unit.pricePerSqm}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > 0) onUpdateUnitPrice(unit.id, val);
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      {unit.status !== 'sold' && (
        <div className="border-t border-slate-800/80 bg-slate-950 p-3.5">
          <button
            onClick={onOpenInquiry}
            className="w-full rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
          >
            {unit.status === 'available' ? 'احجز هذه الوحدة / اطلب معاينة' : 'سجل اهتمامك بالوحدة'}
          </button>
        </div>
      )}
    </aside>
  );
}
