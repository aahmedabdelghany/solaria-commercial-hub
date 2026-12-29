import { useEffect, useState } from 'react';
import { Scan, Smartphone, X } from 'lucide-react';
import { ShopUnit } from '../../types';

export function ArPreviewModal({
  unit,
  onClose,
}: {
  unit: ShopUnit | null;
  onClose: () => void;
}) {
  const [arSupported, setArSupported] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    const nav = navigator as Navigator & {
      xr?: { isSessionSupported?: (mode: string) => Promise<boolean> };
    };
    if (nav.xr?.isSessionSupported) {
      nav.xr
        .isSessionSupported('immersive-ar')
        .then((ok) => {
          if (mounted) setArSupported(Boolean(ok));
        })
        .catch(() => {
          if (mounted) setArSupported(false);
        });
    } else {
      setArSupported(false);
    }
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Scan className="h-5 w-5 text-sky-400" />
            <h3 className="text-base font-bold text-white">معاينة الواقع المعزز (AR Mode)</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-center text-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-500/40 bg-sky-500/15">
            <Smartphone className="h-8 w-8 text-sky-400" />
          </div>

          {arSupported === null ? (
            <p className="text-slate-300">جاري فحص دعم الجهاز للواقع المعزز (WebXR)...</p>
          ) : arSupported ? (
            <div className="space-y-2">
              <p className="text-sm font-bold text-emerald-400">جهازك يدعم WebXR AR!</p>
              <p className="text-slate-300">
                سيتم تشغيل جلسة الواقع المعزز لعرض مجسم {unit ? `الوحدة ${unit.code}` : 'المول'} على طاولة المكتب بمجرد رفع ملف GLB المخصص.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-bold text-amber-300">وضع AR جاهز للأجهزة المدعومة (iOS / Android WebXR)</p>
              <p className="leading-relaxed text-slate-300">
                المتصفح الحالي على سطح المكتب لا يدعم كاميرا AR مباشرة. افتح رابط {unit ? `الوحدة ${unit.code}` : 'المشروع'} من موبايل حديث (Chrome على Android أو Safari QuickLook على iPhone) لتجربة وضع الـ 3D على المكتب أمام العميل.
              </p>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-400">
            الرابط المباشر للوحدة جاهز للمشاركة عبر زر WhatsApp أو نسخ الرابط.
          </div>

          <button
            onClick={onClose}
            className="w-full rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-white hover:bg-sky-400"
          >
            فهمت
          </button>
        </div>
      </div>
    </div>
  );
}
