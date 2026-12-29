import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Palette,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { AppConfig } from '../../types';
import { DEFAULT_APP_CONFIG, validateConfigObject } from '../../config/defaultConfig';

interface ConfigManagerTabProps {
  config: AppConfig;
  isPreviewing: boolean;
  onPreviewConfig: (draft: AppConfig) => void;
  onCancelPreview: () => void;
  onSaveConfig: (next: AppConfig) => void;
  onResetConfig: () => void;
  onRequestConfirm: (opts: { title: string; message: string; onConfirm: () => void }) => void;
}

export function ConfigManagerTab({
  config,
  isPreviewing,
  onPreviewConfig,
  onCancelPreview,
  onSaveConfig,
  onResetConfig,
  onRequestConfirm,
}: ConfigManagerTabProps) {
  const [rawJson, setRawJson] = useState('');
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    errors: string[];
    warnings: string[];
    normalized?: AppConfig;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const handleParseAndValidate = (text: string) => {
    setRawJson(text);
    setStatusMessage('');
    if (!text.trim()) {
      setValidationResult(null);
      return;
    }
    try {
      const parsed = JSON.parse(text);
      const res = validateConfigObject(parsed);
      setValidationResult(res);
    } catch (err) {
      setValidationResult({
        valid: false,
        errors: [`صيغة JSON غير صحيحة: ${err instanceof Error ? err.message : 'Syntax error'}`],
        warnings: [],
      });
    }
  };

  const handleFileUpload = async (file: File) => {
    const text = await file.text();
    handleParseAndValidate(text);
  };

  const handleLogoFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSaveConfig({ ...config, logoUrl: reader.result });
        setStatusMessage('تم تحديث الشعار وحفظه.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.projectNameEn.toLowerCase().replace(/\s+/g, '-')}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Top Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
        <div>
          <h4 className="text-sm font-bold text-white">إدارة الثيم والبراندنج (Config-Driven Design)</h4>
          <p className="text-[11px] text-slate-400">
            غيّر اسم المشروع، الألوان، الشعار، الأدوار، الفئات، واللغة عبر ملف JSON بدون لمس الكود.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/sample-config.json"
            download="sample-config.json"
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            <span>تحميل sample-config.json</span>
          </a>
          <button
            onClick={handleExportConfig}
            className="flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white hover:bg-sky-500"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير Config الحالي</span>
          </button>
          <button
            onClick={() =>
              onRequestConfirm({
                title: 'إعادة ضبط الثيم والإعدادات',
                message: 'هل أنت متأكد من إعادة إعدادات البراندنج والألوان إلى الوضع الافتراضي؟',
                onConfirm: () => {
                  onResetConfig();
                  setStatusMessage('تمت إعادة الإعدادات للوضع الافتراضي.');
                },
              })
            }
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>إعادة للافتراضي</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Import JSON + Validation + Live Preview */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <span className="font-bold text-white">استيراد ملف Config (JSON)</span>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-sky-300 hover:bg-slate-700">
            <Upload className="h-3.5 w-3.5" />
            <span>اختر ملف .json</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />
          </label>
        </div>

        <textarea
          rows={5}
          dir="ltr"
          value={rawJson}
          onChange={(e) => handleParseAndValidate(e.target.value)}
          placeholder='الصق محتوى JSON هنا أو اختر ملف من الأعلى للتحقق والمعاينة...'
          className="w-full rounded-xl border border-slate-800 bg-slate-900 p-3 font-mono text-[11px] text-slate-200 outline-none focus:border-sky-500"
        />

        {validationResult && (
          <div className="space-y-2">
            {validationResult.errors.length > 0 && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-rose-300">
                <div className="mb-1 flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-4 w-4" />
                  <span>أخطاء التحقق:</span>
                </div>
                <ul className="list-disc pr-5">
                  {validationResult.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
            {validationResult.warnings.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-amber-300">
                <ul className="list-disc pr-5">
                  {validationResult.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
            {validationResult.valid && validationResult.normalized && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
                <span className="font-bold text-emerald-300">
                  الملف سليم وجاهز ({validationResult.normalized.projectNameAr})
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => onPreviewConfig(validationResult.normalized!)}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>معاينة قبل التطبيق</span>
                  </button>
                  <button
                    onClick={() => {
                      onSaveConfig(validationResult.normalized!);
                      setStatusMessage('تم تطبيق وحفظ ملف الإعدادات بنجاح.');
                    }}
                    className="rounded-lg bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-500"
                  >
                    تطبيق وحفظ
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isPreviewing && (
          <div className="flex items-center justify-between rounded-xl border border-amber-400 bg-amber-500/20 p-3 text-amber-200">
            <span>أنت الآن في وضع المعاينة المؤقتة لملف الـ Config.</span>
            <div className="flex gap-2">
              <button
                onClick={onCancelPreview}
                className="rounded-lg bg-slate-800 px-3 py-1 text-white"
              >
                إلغاء المعاينة
              </button>
              <button
                onClick={() => {
                  onSaveConfig(config);
                  setStatusMessage('تم اعتماد المعاينة وحفظ الإعدادات.');
                }}
                className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
              >
                اعتماد وحفظ
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Inline Visual Controls */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center gap-2 font-bold text-white">
          <Palette className="h-4 w-4 text-sky-400" />
          <span>تعديل سريع للبراندنج والألوان والهيرو</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-slate-400">اسم المشروع (عربي)</label>
            <input
              value={config.projectNameAr}
              onChange={(e) => onSaveConfig({ ...config, projectNameAr: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Project Name (EN)</label>
            <input
              dir="ltr"
              value={config.projectNameEn}
              onChange={(e) => onSaveConfig({ ...config, projectNameEn: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">رابط الشعار أو رفع صورة (Base64)</label>
            <div className="flex gap-2">
              <input
                dir="ltr"
                value={config.logoUrl.startsWith('data:') ? '[Base64 Image]' : config.logoUrl}
                onChange={(e) => onSaveConfig({ ...config, logoUrl: e.target.value })}
                placeholder="https://... أو ارفع صورة"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
              />
              <label className="cursor-pointer whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-sky-300 hover:bg-slate-700">
                رفع
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLogoFileUpload(f);
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-slate-400">رقم الواتساب للتواصل</label>
            <input
              dir="ltr"
              value={config.contact.whatsapp}
              onChange={(e) =>
                onSaveConfig({
                  ...config,
                  contact: { ...config.contact, whatsapp: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(
            [
              ['primary', 'الأساسي'],
              ['accent', 'التمييز'],
              ['statusAvailable', 'لون المتاح'],
              ['statusReserved', 'لون المحجوز'],
              ['statusSold', 'لون المباع'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5">
              <span className="text-slate-300">{label}</span>
              <input
                type="color"
                value={config.colors[key]}
                onChange={(e) =>
                  onSaveConfig({
                    ...config,
                    colors: { ...config.colors, [key]: e.target.value },
                  })
                }
                className="h-6 w-8 cursor-pointer bg-transparent"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="flex cursor-pointer items-center gap-2 text-slate-200">
            <input
              type="checkbox"
              checked={config.hero.enabled}
              onChange={(e) =>
                onSaveConfig({ ...config, hero: { ...config.hero, enabled: e.target.checked } })
              }
              className="accent-sky-500"
            />
            <span>إظهار شريط الترحيب (Hero Banner)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-slate-200">
            <input
              type="checkbox"
              checked={config.rtl}
              onChange={(e) =>
                onSaveConfig({
                  ...config,
                  rtl: e.target.checked,
                  defaultLanguage: e.target.checked ? 'ar' : 'en',
                })
              }
              className="accent-sky-500"
            />
            <span>اتجاه عربي (RTL)</span>
          </label>
        </div>
      </div>

      {/* Optional Firebase Cloud Sync Settings */}
      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <label className="flex cursor-pointer items-center gap-2 font-bold text-white">
          <input
            type="checkbox"
            checked={Boolean(config.firebase?.enabled)}
            onChange={(e) =>
              onSaveConfig({
                ...config,
                firebase: {
                  ...(config.firebase ?? DEFAULT_APP_CONFIG.firebase!),
                  enabled: e.target.checked,
                },
              })
            }
            className="accent-amber-500"
          />
          <span>تفعيل مزامنة Firebase الاختيارية (لا يؤثر على العمل Offline)</span>
        </label>
        {config.firebase?.enabled && (
          <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-3">
            <input
              dir="ltr"
              placeholder="Firebase Project ID"
              value={config.firebase.projectId}
              onChange={(e) =>
                onSaveConfig({
                  ...config,
                  firebase: { ...config.firebase!, projectId: e.target.value },
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
            <input
              dir="ltr"
              placeholder="Firebase API Key"
              value={config.firebase.apiKey}
              onChange={(e) =>
                onSaveConfig({
                  ...config,
                  firebase: { ...config.firebase!, apiKey: e.target.value },
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
            <input
              dir="ltr"
              placeholder="Collection (e.g. solaria_units)"
              value={config.firebase.collectionName}
              onChange={(e) =>
                onSaveConfig({
                  ...config,
                  firebase: { ...config.firebase!, collectionName: e.target.value },
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
