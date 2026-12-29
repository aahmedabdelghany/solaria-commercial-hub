import { useState } from 'react';
import { CheckCircle2, FileBox, MapPin, Navigation, RotateCcw, Upload, X } from 'lucide-react';
import { AppConfig, LeadInquiry, ShopUnit } from '../../types';

export function LocationModal({
  config,
  onClose,
}: {
  config: AppConfig;
  onClose: () => void;
}) {
  const [viewIdx, setViewIdx] = useState<1 | 2>(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-white">الموقع العام ومعالم المنطقة</h3>
              <p className="text-[11px] text-slate-400">
                {config.rtl ? config.location.addressAr : config.location.addressEn}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => setViewIdx(1)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  viewIdx === 1 ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                منظور جوي عام
              </button>
              <button
                onClick={() => setViewIdx(2)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  viewIdx === 2 ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                تفاصيل المحاور والمداخل
              </button>
            </div>
            <span className="text-xs text-slate-400">{config.contact.salesOfficeHours}</span>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <img
              src={viewIdx === 1 ? config.location.mapImage1 : config.location.mapImage2}
              alt="Aerial Masterplan"
              className="max-h-[48vh] w-full object-cover"
            />
          </div>

          {/* Landmarks / POIs from Config */}
          {config.location.landmarks.length > 0 && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {config.location.landmarks.map((lm) => (
                <div
                  key={lm.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5 text-xs"
                >
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <Navigation className="h-3.5 w-3.5 text-sky-400" />
                    <span>{config.rtl ? lm.nameAr : lm.nameEn}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{lm.category}</span>
                    <span className="font-bold text-emerald-400">{lm.distance}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function GlbUploadModal({
  hasCustomGlb,
  detectedMeshes,
  onUploadFile,
  onResetDefault,
  onClose,
}: {
  hasCustomGlb: boolean;
  detectedMeshes: string[];
  onUploadFile: (file: File) => void;
  onResetDefault: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileBox className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">معاينة موديل المعماري (.GLB / .glTF)</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 leading-relaxed text-slate-200">
            <p className="font-bold text-sky-300">إزاي تربط موديل Revit / Blender بالسيستم أوتوماتيك؟</p>
            <p className="mt-1 text-slate-300">
              سمّي كل محل جوه الموديل باسم زي <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">GF-01</code> أو{' '}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">Shop_01</code> وصدره بصيغة <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">.glb</code> مضغوطة.
            </p>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-8 text-center transition hover:border-sky-500">
            <Upload className="h-8 w-8 text-sky-400" />
            <span className="text-sm font-bold text-white">اضغط لاختيار ملف .GLB أو .glTF من جهازك</span>
            <span className="text-[11px] text-slate-400">يشتغل محلياً في المتصفح فوراً بدون رفع لسيرفر</span>
            <input
              type="file"
              accept=".glb,.gltf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadFile(file);
              }}
            />
          </label>

          {hasCustomGlb && (
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400">
                  تم تحميل الموديل بنجاح ({detectedMeshes.length} Mesh)
                </span>
                <button
                  onClick={onResetDefault}
                  className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-slate-200 hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>العودة للموديل الافتراضي</span>
                </button>
              </div>
              {detectedMeshes.length > 0 && (
                <div className="max-h-28 overflow-y-auto text-[11px] text-slate-400">
                  {detectedMeshes.slice(0, 30).join(' • ')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function InquiryModal({
  unit,
  onSubmit,
  onClose,
}: {
  unit: ShopUnit;
  onSubmit: (data: Omit<LeadInquiry, 'id' | 'createdAt' | 'shopId' | 'shopCode'>) => void;
  onClose: () => void;
}) {
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [activityType, setActivityType] = useState('');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !phone.trim()) return;
    onSubmit({ clientName, phone, email, activityType, notes });
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <h3 className="text-base font-bold text-white">طلب حجز / معاينة وحدة {unit.code}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {done ? (
          <div className="space-y-3 p-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h4 className="text-base font-extrabold text-white">تم تسجيل طلبك بنجاح!</h4>
            <p className="text-xs text-slate-400">
              فريق المبيعات هيتواصل معاك قريباً لتأكيد معاينة وحدة {unit.code} ({unit.grossArea} م²).
            </p>
            <button
              onClick={onClose}
              className="mt-2 rounded-xl bg-sky-500 px-6 py-2 text-xs font-bold text-white hover:bg-sky-400"
            >
              إغلاق
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 p-5 text-xs">
            <div>
              <label className="mb-1 block text-slate-300">الاسم بالكامل *</label>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="مثال: أحمد محمود"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">رقم الموبايل *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">النشاط التجاري المقترح</label>
              <input
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                placeholder="كافيه / براند ملابس / صيدلية..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">ملاحظات</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-sky-500"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-500 py-2.5 text-sm font-bold text-white hover:bg-sky-400"
            >
              إرسال الطلب
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
