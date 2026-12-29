import { useState } from 'react';
import { Activity, Link2, RefreshCw, Trash2 } from 'lucide-react';
import { CrmConfig, CrmPreset, CrmSyncLogEntry } from '../../types';
import { CRM_PRESETS } from '../../utils/crmConnector';

interface CrmIntegrationTabProps {
  crmConfig: CrmConfig;
  syncLogs: CrmSyncLogEntry[];
  isSyncing: boolean;
  onUpdateCrmConfig: (next: CrmConfig) => void;
  onTestConnection: () => void;
  onSyncNow: () => void;
  onClearLogs: () => void;
}

export function CrmIntegrationTab({
  crmConfig,
  syncLogs,
  isSyncing,
  onUpdateCrmConfig,
  onTestConnection,
  onSyncNow,
  onClearLogs,
}: CrmIntegrationTabProps) {
  const [showKey, setShowKey] = useState(false);

  const applyPreset = (preset: CrmPreset) => {
    const def = CRM_PRESETS[preset].defaults;
    onUpdateCrmConfig({
      ...crmConfig,
      preset,
      authHeader: def.authHeader ?? crmConfig.authHeader,
      endpoints: def.endpoints ? { ...def.endpoints } : crmConfig.endpoints,
      fieldMapping: def.fieldMapping ? { ...def.fieldMapping } : crmConfig.fieldMapping,
      directions: def.directions ? { ...def.directions } : crmConfig.directions,
    });
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Enable & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-sky-400" />
            <h4 className="text-sm font-bold text-white">تكامل أنظمة الـ CRM (REST / Webhook)</h4>
          </div>
          <p className="text-[11px] text-slate-400">
            بدون إدخال رابط ومفتاح الـ API يظل التكامل متوقفاً بأمان والتطبيق يعمل Offline بدون أي مشاكل.
          </p>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-bold text-white">
          <input
            type="checkbox"
            checked={crmConfig.enabled}
            onChange={(e) => onUpdateCrmConfig({ ...crmConfig, enabled: e.target.checked })}
            className="accent-emerald-500"
          />
          <span>{crmConfig.enabled ? 'التكامل مفعل' : 'معطل (آمن)'}</span>
        </label>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(Object.keys(CRM_PRESETS) as CrmPreset[]).map((p) => (
          <button
            key={p}
            onClick={() => applyPreset(p)}
            className={`rounded-xl border p-3 text-right transition ${
              crmConfig.preset === p
                ? 'border-sky-400 bg-sky-500/15'
                : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
            }`}
          >
            <div className="font-bold text-white">{CRM_PRESETS[p].labelAr}</div>
            <div className="mt-1 text-[11px] text-slate-400">{CRM_PRESETS[p].descriptionAr}</div>
          </button>
        ))}
      </div>

      {/* Connection Credentials & Endpoints */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-slate-400">Base URL (رابط سيرفر الـ CRM)</label>
            <input
              dir="ltr"
              value={crmConfig.baseUrl}
              onChange={(e) => onUpdateCrmConfig({ ...crmConfig, baseUrl: e.target.value })}
              placeholder="https://api.your-crm.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Auth Header Name</label>
            <input
              dir="ltr"
              value={crmConfig.authHeader}
              onChange={(e) => onUpdateCrmConfig({ ...crmConfig, authHeader: e.target.value })}
              placeholder="Authorization"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-slate-400">API Key / Bearer Token (يدخله الأدمن)</label>
            <div className="flex gap-1.5">
              <input
                dir="ltr"
                type={showKey ? 'text' : 'password'}
                value={crmConfig.apiKey}
                onChange={(e) => onUpdateCrmConfig({ ...crmConfig, apiKey: e.target.value })}
                placeholder="أدخل مفتاح الـ API الخاص بك..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="rounded-lg bg-slate-800 px-2.5 text-slate-300"
              >
                {showKey ? 'إخفاء' : 'إظهار'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="flex cursor-pointer items-center gap-1.5 text-slate-200">
              <input
                type="checkbox"
                checked={crmConfig.directions.pushLeadsOut}
                onChange={(e) =>
                  onUpdateCrmConfig({
                    ...crmConfig,
                    directions: { ...crmConfig.directions, pushLeadsOut: e.target.checked },
                  })
                }
                className="accent-sky-500"
              />
              <span>إرسال العملاء (Push Out)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-slate-200">
              <input
                type="checkbox"
                checked={crmConfig.directions.pullInventoryIn}
                onChange={(e) =>
                  onUpdateCrmConfig({
                    ...crmConfig,
                    directions: { ...crmConfig.directions, pullInventoryIn: e.target.checked },
                  })
                }
                className="accent-emerald-500"
              />
              <span>سحب الحالات والأسعار (Pull In)</span>
            </label>
          </div>
        </div>

        {/* Endpoints */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          {(
            [
              ['testPath', 'Test Path'],
              ['pushLeadPath', 'Push Leads Path'],
              ['pullInventoryPath', 'Pull Units Path'],
              ['syncStatusPath', 'Sync Status Path'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="mb-1 block text-[11px] text-slate-400">{label}</label>
              <input
                dir="ltr"
                value={crmConfig.endpoints[key]}
                onChange={(e) =>
                  onUpdateCrmConfig({
                    ...crmConfig,
                    endpoints: { ...crmConfig.endpoints, [key]: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-white"
              />
            </div>
          ))}
        </div>

        {/* Field Mapping */}
        <div>
          <label className="mb-1.5 block font-bold text-slate-300">ربط الحقول (Field Mapping)</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['unitCode', 'كود الوحدة'],
                ['status', 'حالة الوحدة'],
                ['pricePerSqm', 'سعر المتر'],
                ['leadName', 'اسم العميل'],
                ['leadPhone', 'موبايل العميل'],
                ['leadEmail', 'بريد العميل'],
                ['leadUnitCode', 'وحدة العميل'],
                ['leadNotes', 'ملاحظات'],
              ] as const
            ).map(([k, label]) => (
              <div key={k}>
                <span className="text-[10px] text-slate-400">{label}</span>
                <input
                  dir="ltr"
                  value={crmConfig.fieldMapping[k]}
                  onChange={(e) =>
                    onUpdateCrmConfig({
                      ...crmConfig,
                      fieldMapping: { ...crmConfig.fieldMapping, [k]: e.target.value },
                    })
                  }
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-sky-300"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Custom Headers + Auto-Sync */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-slate-400">Custom Headers (JSON)</label>
            <textarea
              dir="ltr"
              rows={2}
              value={crmConfig.headersJson}
              onChange={(e) => onUpdateCrmConfig({ ...crmConfig, headersJson: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 font-mono text-[11px] text-slate-200"
            />
          </div>
          <div className="flex flex-col justify-between gap-2">
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={crmConfig.autoSync}
                  onChange={(e) => onUpdateCrmConfig({ ...crmConfig, autoSync: e.target.checked })}
                  className="accent-sky-500"
                />
                <span>مزامنة تلقائية كل</span>
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={crmConfig.intervalMinutes}
                onChange={(e) =>
                  onUpdateCrmConfig({ ...crmConfig, intervalMinutes: Math.max(1, Number(e.target.value) || 15) })
                }
                className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center text-white"
              />
              <span className="text-slate-400">دقيقة</span>
            </div>

            <div className="flex gap-2">
              <button
                disabled={isSyncing}
                onClick={onTestConnection}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-500/50 bg-sky-500/15 py-2 font-bold text-sky-300 hover:bg-sky-500/25 disabled:opacity-50"
              >
                <Activity className="h-4 w-4" />
                <span>Test Connection</span>
              </button>
              <button
                disabled={isSyncing || !crmConfig.enabled}
                onClick={onSyncNow}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Sync Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Log */}
      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <span className="font-bold text-white">سجل المزامنة (Sync Log)</span>
          {syncLogs.length > 0 && (
            <button
              onClick={onClearLogs}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>مسح السجل</span>
            </button>
          )}
        </div>

        <div className="max-h-44 space-y-1.5 overflow-y-auto">
          {syncLogs.length === 0 ? (
            <div className="py-6 text-center text-slate-500">لا توجد عمليات مزامنة مسجلة بعد.</div>
          ) : (
            syncLogs.map((log) => (
              <div
                key={log.id}
                className={`rounded-lg border p-2.5 ${
                  log.status === 'SUCCESS'
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-rose-500/30 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    [{log.direction}] {log.message}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(log.timestamp).toLocaleString('ar-EG')}
                  </span>
                </div>
                {log.details && <div className="mt-1 text-[11px] text-slate-300">{log.details}</div>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
