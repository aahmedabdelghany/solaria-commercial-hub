import { GitCompare, Trash2, X } from 'lucide-react';
import { AppConfig, ShopUnit } from '../../types';
import { calculateUnitPrice, formatEGP } from '../../data/shopsData';

interface CompareModalProps {
  units: ShopUnit[];
  config: AppConfig;
  showPrices: boolean;
  onRemove: (id: number) => void;
  onSelectUnit: (unit: ShopUnit) => void;
  onClose: () => void;
}

export function CompareModal({
  units,
  config,
  showPrices,
  onRemove,
  onSelectUnit,
  onClose,
}: CompareModalProps) {
  const currency = config.rtl ? config.currency.symbolAr : config.currency.symbolEn;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-sky-400" />
            <h3 className="text-base font-bold text-white">مقارنة الوحدات ({units.length})</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {units.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400">
              لم تضف أي وحدات للمقارنة بعد. اضغط على أيقونة المقارنة في كارت أي وحدة لإضافتها.
            </div>
          ) : (
            <table className="w-full min-w-[600px] border-collapse text-right text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="p-3">المواصفات</th>
                  {units.map((u) => (
                    <th key={u.id} className="p-3 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-sky-400">{u.code}</span>
                        <button
                          onClick={() => onRemove(u.id)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                          title="إزالة من المقارنة"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                <tr>
                  <td className="p-3 font-semibold text-slate-400">الحالة</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3 font-bold">
                      {u.status === 'available' ? 'متاح' : u.status === 'reserved' ? 'محجوز' : 'مباع'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">الدور / المنطقة</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3">{u.floor} • {u.zone}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">النشاط</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3">{u.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">المساحة الداخلية</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3 font-bold">{u.grossArea} م²</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">مساحة التراس</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3 text-emerald-400">
                      {u.outdoorArea > 0 ? `${u.outdoorArea} م²` : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">الواجهة (Frontage)</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3">{u.frontage}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">الإطلالة (View)</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3">{u.view}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">سعر المتر</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3">
                      {showPrices ? formatEGP(u.pricePerSqm, currency) : 'عند الطلب'}
                    </td>
                  ))}
                </tr>
                <tr className="bg-sky-500/5">
                  <td className="p-3 font-bold text-white">السعر الإجمالي</td>
                  {units.map((u) => (
                    <td key={u.id} className="p-3 text-sm font-black text-sky-300">
                      {showPrices ? formatEGP(calculateUnitPrice(u), currency) : 'عند الطلب'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">قسط ربع سنوي تقديري (20% / 5 سنوات)</td>
                  {units.map((u) => {
                    const total = calculateUnitPrice(u);
                    const q = Math.round((total * 0.8) / 20);
                    return (
                      <td key={u.id} className="p-3 font-bold text-emerald-400">
                        {showPrices ? formatEGP(q, currency) : 'عند الطلب'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-3" />
                  {units.map((u) => (
                    <td key={u.id} className="p-3">
                      <button
                        onClick={() => {
                          onSelectUnit(u);
                          onClose();
                        }}
                        className="w-full rounded-xl bg-sky-500 py-2 text-xs font-bold text-white hover:bg-sky-400"
                      >
                        معاينة في الـ 3D
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
