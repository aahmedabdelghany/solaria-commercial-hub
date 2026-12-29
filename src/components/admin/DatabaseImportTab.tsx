import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  Database,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import { AppConfig, ShopUnit } from '../../types';
import {
  ColumnMapping,
  TARGET_FIELD_LABELS,
  TargetField,
  applyImportToInventory,
  autoDetectMapping,
  downloadSampleTemplateXlsx,
  exportUnitsToCsv,
  exportUnitsToJson,
  exportUnitsToXlsx,
  parseImportFile,
  validateAndTransformRows,
} from '../../utils/importUnits';
import { syncUnitsToFirebaseOptional } from '../../utils/firebaseOptional';

interface DatabaseImportTabProps {
  shops: ShopUnit[];
  config: AppConfig;
  onUpdateShops: (next: ShopUnit[], auditReason: string) => void;
  onRequestConfirm: (opts: { title: string; message: string; onConfirm: () => void }) => void;
}

export function DatabaseImportTab({
  shops,
  config,
  onUpdateShops,
  onRequestConfirm,
}: DatabaseImportTabProps) {
  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [parseError, setParseError] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleFile = async (file: File) => {
    setParseError('');
    setFeedback('');
    try {
      const res = await parseImportFile(file);
      setFileName(file.name);
      setHeaders(res.headers);
      setRawRows(res.rows);
      setMapping(autoDetectMapping(res.headers));
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'تعذر قراءة الملف.');
    }
  };

  const validation = useMemo(() => {
    if (!mapping || rawRows.length === 0) return null;
    return validateAndTransformRows(rawRows, mapping);
  }, [rawRows, mapping]);

  const executeImport = () => {
    if (!validation || validation.errors.length > 0 || validation.units.length === 0) return;
    const next = applyImportToInventory(shops, validation.units, importMode);
    const reason = `${importMode === 'replace' ? 'استيراد Replace All' : 'استيراد Merge'} (${fileName || 'ملف'})`;
    onUpdateShops(next, reason);
    setFeedback(
      `تم أخذ نسخة احتياطية تلقائية واستيراد ${validation.units.length} وحدة بنجاح (${
        importMode === 'replace' ? 'استبدال كامل' : 'دمج وتحديث بالكود'
      }). إجمالي المخزون الآن: ${next.length} وحدة.`
    );
  };

  const handleApplyImport = () => {
    if (!validation || validation.errors.length > 0 || validation.units.length === 0) return;
    if (importMode === 'replace') {
      onRequestConfirm({
        title: 'تأكيد استبدال كامل المخزون (Replace All)',
        message: `سيتم استبدال كل الوحدات الحالية (${shops.length} وحدة) بالوحدات الجديدة (${validation.units.length} وحدة). سيتم حفظ نسخة احتياطية تلقائياً قبل التنفيذ.`,
        onConfirm: executeImport,
      });
      return;
    }
    executeImport();
  };

  const handleFirebasePush = async () => {
    const res = await syncUnitsToFirebaseOptional(config, shops);
    setFeedback(res.message);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Export & Templates Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-sky-400" />
          <span className="font-bold text-white">المخزون الحالي: {shops.length} وحدة</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <a
            href="/sample-units-template.csv"
            download="sample-units-template.csv"
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-200 hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-amber-400" />
            <span>Template CSV</span>
          </a>
          <button
            onClick={downloadSampleTemplateXlsx}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-200 hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            <span>Template Excel</span>
          </button>
          <button
            onClick={() => exportUnitsToXlsx(shops)}
            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-bold text-white hover:bg-emerald-500"
          >
            تصدير Excel
          </button>
          <button
            onClick={() => exportUnitsToCsv(shops)}
            className="rounded-lg bg-sky-600 px-2.5 py-1.5 font-bold text-white hover:bg-sky-500"
          >
            تصدير CSV
          </button>
          <button
            onClick={() => exportUnitsToJson(shops)}
            className="rounded-lg bg-indigo-600 px-2.5 py-1.5 font-bold text-white hover:bg-indigo-500"
          >
            تصدير JSON
          </button>
          {config.firebase?.enabled && (
            <button
              onClick={handleFirebasePush}
              className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 font-bold text-slate-950 hover:bg-amber-400"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>رفع لـ Firebase</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      {parseError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-rose-300">
          {parseError}
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-6 text-center transition hover:border-sky-500"
      >
        <Upload className="h-7 w-7 text-sky-400" />
        <div className="text-sm font-bold text-white">
          اسحب وأفلت ملف Excel (.xlsx) أو CSV أو JSON هنا، أو اضغط للاختيار
        </div>
        <div className="text-[11px] text-slate-400">
          {fileName ? `الملف المختار: ${fileName} (${rawRows.length} صف)` : 'يدعم التعرف التلقائي على الأعمدة العربية والإنجليزية'}
        </div>
        <input
          type="file"
          accept=".xlsx,.xls,.csv,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </label>

      {/* Column Mapping + Mode + Preview */}
      {mapping && headers.length > 0 && (
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-bold text-white">ربط الأعمدة (Column Mapping)</h4>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">وضع الاستيراد:</span>
              <button
                onClick={() => setImportMode('merge')}
                className={`rounded-lg px-3 py-1 font-bold ${
                  importMode === 'merge' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                دمج وتحديث بالكود (Merge)
              </button>
              <button
                onClick={() => setImportMode('replace')}
                className={`rounded-lg px-3 py-1 font-bold ${
                  importMode === 'replace' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                استبدال الكل (Replace All)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {(Object.keys(TARGET_FIELD_LABELS) as TargetField[]).map((field) => (
              <div key={field}>
                <label className="mb-1 block text-[11px] text-slate-400">
                  {TARGET_FIELD_LABELS[field].labelAr}
                  {TARGET_FIELD_LABELS[field].required && <span className="text-rose-400"> *</span>}
                </label>
                <select
                  value={mapping[field]}
                  onChange={(e) => setMapping({ ...mapping, [field]: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="">-- تجاهل --</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Validation Report */}
          {validation && (
            <div className="space-y-2">
              {validation.errors.length > 0 && (
                <div className="max-h-32 overflow-y-auto rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-rose-300">
                  <div className="mb-1 flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-4 w-4" />
                    <span>أخطاء تمنع الاستيراد ({validation.errors.length}):</span>
                  </div>
                  <ul className="list-disc pr-5">
                    {validation.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {validation.warnings.length > 0 && (
                <div className="max-h-24 overflow-y-auto rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-amber-300">
                  <div className="mb-1 font-bold">تنبيهات ({validation.warnings.length}):</div>
                  <ul className="list-disc pr-5">
                    {validation.warnings.slice(0, 8).map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Preview Table */}
              {validation.units.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">
                      معاينة أول {Math.min(12, validation.units.length)} من {validation.units.length} وحدة صالحة
                    </span>
                    <button
                      disabled={validation.errors.length > 0}
                      onClick={handleApplyImport}
                      className="rounded-xl bg-emerald-600 px-4 py-2 font-extrabold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      اعتماد وحفظ ({validation.units.length} وحدة)
                    </button>
                  </div>

                  <div className="max-h-56 overflow-auto rounded-xl border border-slate-800">
                    <table className="w-full border-collapse text-right text-[11px]">
                      <thead className="bg-slate-900 text-slate-400">
                        <tr>
                          <th className="p-2">الكود</th>
                          <th className="p-2">الدور</th>
                          <th className="p-2">النشاط</th>
                          <th className="p-2">الداخلية</th>
                          <th className="p-2">التراس</th>
                          <th className="p-2">سعر المتر</th>
                          <th className="p-2">الحالة</th>
                          <th className="p-2">المنطقة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-slate-200">
                        {validation.units.slice(0, 12).map((u, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/60">
                            <td className="p-2 font-bold text-sky-400">{u.code}</td>
                            <td className="p-2">{u.floor}</td>
                            <td className="p-2">{u.category}</td>
                            <td className="p-2">{u.grossArea} م²</td>
                            <td className="p-2">{u.outdoorArea} م²</td>
                            <td className="p-2">{u.pricePerSqm.toLocaleString()}</td>
                            <td className="p-2">{u.status}</td>
                            <td className="p-2">{u.zone}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
