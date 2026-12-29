import { useState } from 'react';
import {
  Calculator,
  Check,
  Compass,
  Copy,
  DoorOpen,
  Eye,
  GitCompare,
  Heart,
  Mail,
  Maximize2,
  MessageCircle,
  Paintbrush,
  Scan,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import {
  AppConfig,
  CameraMode,
  CustomBrandingState,
  ShopUnit,
  StorefrontTheme,
  UnitStatus,
  UserRole,
} from '../../types';
import { calculateUnitPrice, formatEGP } from '../../data/shopsData';
import { hasPermission } from '../../utils/authSecurity';

interface UnitDetailsDrawerProps {
  unit: ShopUnit | null;
  config: AppConfig;
  currentRole: UserRole;
  isFavorite: boolean;
  isCompared: boolean;
  customBranding: CustomBrandingState;
  onClose: () => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  onBrandingChange: (next: CustomBrandingState) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  onUpdateUnitStatus: (id: number, status: UnitStatus) => void;
  onUpdateUnitPrice: (id: number, pricePerSqm: number) => void;
  onUpdateUnitInternal: (
    id: number,
    patch: Partial<Pick<ShopUnit, 'internalPricePerSqm' | 'internalNotes' | 'isHiddenFromVisitors'>>
  ) => void;
  onOpenInquiry: () => void;
  onOpenAr: () => void;
  onRecordShare: () => void;
}

const SIGN_COLORS = ['#0284c7', '#d97706', '#059669', '#7c3aed', '#be123c', '#18181b'];

export function UnitDetailsDrawer({
  unit,
  config,
  currentRole,
  isFavorite,
  isCompared,
  customBranding,
  onClose,
  onToggleFavorite,
  onToggleCompare,
  onBrandingChange,
  onCameraModeChange,
  onUpdateUnitStatus,
  onUpdateUnitPrice,
  onUpdateUnitInternal,
  onOpenInquiry,
  onOpenAr,
  onRecordShare,
}: UnitDetailsDrawerProps) {
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [years, setYears] = useState(5);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!unit) return null;

  const canEditUnits = hasPermission(currentRole, 'EDIT_UNITS');
  const showPublicPrice =
    currentRole !== 'visitor' || config.visibility.showPublicPricesToVisitors;
  const showInternalPrice =
    hasPermission(currentRole, 'VIEW_INTERNAL_FIELDS') ||
    config.visibility.showInternalPriceToVisitors;
  const showInternalNotes =
    hasPermission(currentRole, 'VIEW_INTERNAL_FIELDS') ||
    config.visibility.showInternalNotesToVisitors;

  const currency = config.rtl ? config.currency.symbolAr : config.currency.symbolEn;
  const totalPrice = calculateUnitPrice(unit);
  const downPayment = (totalPrice * downPaymentPct) / 100;
  const remaining = totalPrice - downPayment;
  const quarterlyInstallment = remaining / (years * 4);

  const statusLabels: Record<UnitStatus, { label: string; cls: string }> = {
    available: { label: 'متاح للبيع', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
    reserved: { label: 'محجوز مبدئياً', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    sold: { label: 'تم البيع', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
  };

  const shareUrl = `${window.location.origin}/#unit=${encodeURIComponent(unit.code)}`;
  const shareSummary = `تفاصيل وحدة ${unit.code} - ${config.projectNameAr}\nالدور: ${unit.floor} | المنطقة: ${unit.zone}\nالمساحة الداخلية: ${unit.grossArea} م²${unit.outdoorArea > 0 ? ` + تراس: ${unit.outdoorArea} م²` : ''}\nالإطلالة: ${unit.view}\nالسعر الإجمالي: ${formatEGP(totalPrice, currency)}\nالرابط: ${shareUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    onRecordShare();
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const whatsappHref = `https://wa.me/${config.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(shareSummary)}`;
  const mailtoHref = `mailto:?subject=${encodeURIComponent(`وحدة ${unit.code} - ${config.projectNameEn}`)}&body=${encodeURIComponent(shareSummary)}`;

  return (
    <aside className="pointer-events-auto fixed bottom-4 left-4 top-20 z-20 flex w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950/95 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-800/80 bg-gradient-to-l from-slate-900 to-slate-950 p-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-white">وحدة {unit.code}</h2>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusLabels[unit.status].cls}`}>
              {statusLabels[unit.status].label}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">{unit.floor} • {unit.zone}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onToggleFavorite(unit.id)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
            title="المفضلة"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-400 text-rose-400' : ''}`} />
          </button>
          <button
            onClick={() => onToggleCompare(unit.id)}
            className={`rounded-lg p-1.5 hover:bg-slate-800 ${isCompared ? 'text-sky-400' : 'text-slate-400'}`}
            title="إضافة للمقارنة"
          >
            <GitCompare className="h-4 w-4" />
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-3.5">
        {/* Quick Camera & View Inspection Buttons */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onCameraModeChange('street')}
            className="flex items-center justify-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 py-2 text-[11px] font-bold text-sky-300 transition hover:bg-sky-500/25"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>الواجهة</span>
          </button>
          <button
            onClick={() => {
              onBrandingChange({ ...customBranding, showInteriorFitout: true });
              onCameraModeChange('inside');
            }}
            className="flex items-center justify-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 py-2 text-[11px] font-bold text-indigo-300 transition hover:bg-indigo-500/25"
          >
            <DoorOpen className="h-3.5 w-3.5" />
            <span>داخل المحل</span>
          </button>
          <button
            onClick={() => onCameraModeChange('frontage')}
            className="flex items-center justify-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>فيو البلكونة</span>
          </button>
          <button
            onClick={onOpenAr}
            className="flex items-center justify-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 py-2 text-[11px] font-bold text-amber-300 transition hover:bg-amber-500/25"
          >
            <Scan className="h-3.5 w-3.5" />
            <span>معاينة AR</span>
          </button>
        </div>

        {/* Specs Cards */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <Maximize2 className="h-3 w-3 text-sky-400" />
              <span>المساحة الداخلية</span>
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-white">{unit.grossArea} م²</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <Trees className="h-3 w-3 text-emerald-400" />
              <span>التراس الخارجي</span>
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-emerald-400">
              {unit.outdoorArea > 0 ? `${unit.outdoorArea} م²` : 'بدون تراس'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[10px] text-slate-400">الواجهة</div>
            <div className="mt-0.5 text-[11px] font-bold text-slate-100">{unit.frontage}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[10px] text-slate-400">سعر المتر</div>
            <div className="mt-0.5 text-xs font-bold text-sky-300">
              {showPublicPrice ? formatEGP(unit.pricePerSqm, currency) : 'عند الطلب'}
            </div>
          </div>
        </div>

        {/* Frontage / View Info */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 text-[11px] text-slate-300">
          <span className="font-bold text-sky-300">الإطلالة: </span>
          {unit.view} (ارتفاع {unit.ceilingHeight}م)
        </div>

        {/* Total Price Highlight */}
        <div className="rounded-xl border border-sky-500/30 bg-gradient-to-l from-sky-500/15 to-indigo-500/10 p-3">
          <div className="text-[11px] text-slate-300">السعر الإجمالي للوحدة</div>
          <div className="mt-0.5 text-xl font-black text-white">
            {showPublicPrice ? formatEGP(totalPrice, currency) : 'تواصل مع المبيعات'}
          </div>
        </div>

        {/* Sensitive Internal Fields (Hidden from Visitors by Default) */}
        {(showInternalPrice || showInternalNotes) && (unit.internalPricePerSqm || unit.internalNotes) && (
          <div className="space-y-1 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-[11px]">
            <div className="font-bold text-rose-300">بيانات داخلية سرية (محجوبة عن الزائر)</div>
            {showInternalPrice && unit.internalPricePerSqm && (
              <div className="text-slate-200">
                السعر الداخلي / الحد الأدنى للمتر:{' '}
                <strong className="text-amber-300">{formatEGP(unit.internalPricePerSqm, currency)}</strong>
              </div>
            )}
            {showInternalNotes && unit.internalNotes && (
              <div className="text-slate-300">ملاحظات: {unit.internalNotes}</div>
            )}
          </div>
        )}

        {/* Share / Email / WhatsApp Bar */}
        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900 py-1.5 font-semibold text-slate-200 hover:border-sky-500"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-sky-400" />}
            <span>{copiedLink ? 'تم النسخ' : 'نسخ رابط'}</span>
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            onClick={onRecordShare}
            className="flex items-center justify-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/20"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>واتساب</span>
          </a>
          <a
            href={mailtoHref}
            onClick={onRecordShare}
            className="flex items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900 py-1.5 font-semibold text-slate-200 hover:border-sky-500"
          >
            <Mail className="h-3.5 w-3.5 text-amber-400" />
            <span>إيميل</span>
          </a>
        </div>

        {/* Storefront Customizer */}
        <div className="space-y-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Sparkles className="h-4 w-4" />
            <span>جرّب براندك وديكور محلك في الـ 3D</span>
          </div>

          <input
            type="text"
            maxLength={22}
            value={customBranding.brandName}
            onChange={(e) => onBrandingChange({ ...customBranding, brandName: e.target.value })}
            placeholder="اسم البراند على اليافطة (مثلاً: CAFE ROAST)"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
          />

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[11px] text-slate-400">
              <Paintbrush className="h-3 w-3" />
              لون اليافطة:
            </span>
            <div className="flex items-center gap-1.5">
              {SIGN_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => onBrandingChange({ ...customBranding, signColor: c })}
                  className={`h-5 w-5 rounded-full border-2 transition ${
                    customBranding.signColor === c ? 'scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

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
                className={`rounded-lg border py-1 font-semibold transition ${
                  customBranding.theme === themeKey
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <label className="flex cursor-pointer items-center gap-1.5 text-slate-300">
              <input
                type="checkbox"
                checked={customBranding.showInteriorFitout}
                onChange={(e) =>
                  onBrandingChange({ ...customBranding, showInteriorFitout: e.target.checked })
                }
                className="rounded accent-amber-500"
              />
              <span>تشطيب داخلي</span>
            </label>

            {unit.outdoorArea > 0 && (
              <label className="flex cursor-pointer items-center gap-1.5 text-slate-300">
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
        {showPublicPrice && (
          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Calculator className="h-4 w-4 text-sky-400" />
              <span>حاسبة أنظمة السداد</span>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>المقدم ({downPaymentPct}%)</span>
                <span className="font-bold text-white">{formatEGP(downPayment, currency)}</span>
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
              <span className="text-slate-400">التقسيط:</span>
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

            <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
              <span className="text-slate-400">القسط ربع السنوي ({years * 4} قسط):</span>
              <span className="font-extrabold text-emerald-400">
                {formatEGP(Math.round(quarterlyInstallment), currency)}
              </span>
            </div>
          </div>
        )}

        {/* Role-Guarded Inline Controls (Developer & Sales only) */}
        {canEditUnits && (
          <div className="space-y-2.5 rounded-xl border border-amber-500/50 bg-amber-950/25 p-3">
            <div className="text-xs font-extrabold text-amber-300">تحكم المبيعات والإدارة</div>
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
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] text-slate-300">سعر المتر ({currency})</label>
                <input
                  type="number"
                  step={1000}
                  value={unit.pricePerSqm}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > 0) onUpdateUnitPrice(unit.id, val);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-rose-300">السعر الداخلي ({currency})</label>
                <input
                  type="number"
                  step={1000}
                  value={unit.internalPricePerSqm ?? ''}
                  onChange={(e) =>
                    onUpdateUnitInternal(unit.id, {
                      internalPricePerSqm: Number(e.target.value) || undefined,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-rose-400"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[10px] text-rose-300">ملاحظات داخلية سرية</label>
              <input
                type="text"
                value={unit.internalNotes ?? ''}
                onChange={(e) => onUpdateUnitInternal(unit.id, { internalNotes: e.target.value })}
                placeholder="خصم كاش / شروط خاصة..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-200">
              <input
                type="checkbox"
                checked={Boolean(unit.isHiddenFromVisitors)}
                onChange={(e) =>
                  onUpdateUnitInternal(unit.id, { isHiddenFromVisitors: e.target.checked })
                }
                className="accent-rose-500"
              />
              <span>إخفاء هذه الوحدة عن الزوار</span>
            </label>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      {unit.status !== 'sold' && (
        <div className="border-t border-slate-800/80 bg-slate-950 p-3">
          <button
            onClick={onOpenInquiry}
            className="w-full rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
          >
            {unit.status === 'available' ? 'احجز هذه الوحدة / اطلب معاينة' : 'سجل اهتمامك بالوحدة'}
          </button>
        </div>
      )}
    </aside>
  );
}
