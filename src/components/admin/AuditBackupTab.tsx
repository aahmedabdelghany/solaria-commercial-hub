import { useState } from 'react';
import { ArchiveRestore, Download, History, PlusCircle, ShieldAlert, Trash2 } from 'lucide-react';
import { AuditLogEntry, InventorySnapshot } from '../../types';

interface AuditBackupTabProps {
  auditLogs: AuditLogEntry[];
  snapshots: InventorySnapshot[];
  onCreateSnapshot: () => void;
  onRestoreSnapshot: (snap: InventorySnapshot) => void;
  onClearAuditLogs: () => void;
  onRequestConfirm: (opts: { title: string; message: string; onConfirm: () => void }) => void;
}

export function AuditBackupTab({
  auditLogs,
  snapshots,
  onCreateSnapshot,
  onRestoreSnapshot,
  onClearAuditLogs,
  onRequestConfirm,
}: AuditBackupTabProps) {
  const [filterActor, setFilterActor] = useState('');

  const filteredLogs = auditLogs.filter((l) => {
    if (!filterActor.trim()) return true;
    const q = filterActor.toLowerCase();
    return (
      l.actorUsername.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      (l.details ?? '').toLowerCase().includes(q)
    );
  });

  const handleExportAuditCsv = () => {
    const header = ['timestamp,actorUsername,actorRole,action,target,details'];
    const rows = auditLogs.map((l) =>
      [
        l.timestamp,
        l.actorUsername,
        l.actorRole,
        `"${l.action.replace(/"/g, '""')}"`,
        `"${(l.target ?? '').replace(/"/g, '""')}"`,
        `"${(l.details ?? '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob(['\uFEFF' + [...header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solaria_audit_log.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Snapshots / Auto-Backup */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 font-bold text-white">
              <ArchiveRestore className="h-4 w-4 text-emerald-400" />
              <span>النسخ الاحتياطي التلقائي للمخزون (Snapshots)</span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              يتم أخذ نسخة احتياطية تلقائياً قبل أي استيراد أو Replace All أو استعادة. يمكنك الاسترجاع بضغطة واحدة.
            </p>
          </div>
          <button
            onClick={onCreateSnapshot}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 font-bold text-white hover:bg-emerald-500"
          >
            <PlusCircle className="h-4 w-4" />
            <span>أخذ نسخة احتياطية الآن</span>
          </button>
        </div>

        <div className="max-h-48 space-y-2 overflow-y-auto">
          {snapshots.length === 0 ? (
            <div className="py-5 text-center text-slate-500">لا توجد نسخ احتياطية مسجلة بعد.</div>
          ) : (
            snapshots.map((snap) => (
              <div
                key={snap.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3"
              >
                <div>
                  <div className="font-bold text-white">
                    {snap.reason} — <span className="text-sky-400">{snap.unitsCount} وحدة</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    بواسطة: {snap.createdBy} • {new Date(snap.createdAt).toLocaleString('ar-EG')}
                  </div>
                </div>
                <button
                  onClick={() =>
                    onRequestConfirm({
                      title: 'استرجاع نسخة احتياطية',
                      message: `هل تريد استرجاع المخزون إلى نسخة "${snap.reason}" (${snap.unitsCount} وحدة)؟ سيتم حفظ نسخة احتياطية للوضع الحالي أولاً.`,
                      onConfirm: () => onRestoreSnapshot(snap),
                    })
                  }
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-bold text-amber-300 hover:bg-amber-500/25"
                >
                  استرجاع هذه النسخة
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Audit Log */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-white">
            <History className="h-4 w-4 text-sky-400" />
            <span>سجل التدقيق الأمني (Audit Log — {auditLogs.length})</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={filterActor}
              onChange={(e) => setFilterActor(e.target.value)}
              placeholder="فلتر بالاسم أو العملية..."
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-white"
            />
            <button
              onClick={handleExportAuditCsv}
              className="flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 font-bold text-white hover:bg-sky-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تصدير CSV</span>
            </button>
            {auditLogs.length > 0 && (
              <button
                onClick={() =>
                  onRequestConfirm({
                    title: 'مسح سجل التدقيق',
                    message: 'هل أنت متأكد من مسح سجل التدقيق الأمني بالكامل؟',
                    onConfirm: onClearAuditLogs,
                  })
                }
                className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح</span>
              </button>
            )}
          </div>
        </div>

        <div className="max-h-64 space-y-1.5 overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="py-6 text-center text-slate-500">لا توجد سجلات مطابقة.</div>
          ) : (
            filteredLogs.map((log) => {
              const isSecurityAlert = log.action.includes('FAILED') || log.action.includes('UNAUTHORIZED');
              return (
                <div
                  key={log.id}
                  className={`rounded-lg border p-2.5 ${
                    isSecurityAlert
                      ? 'border-rose-500/40 bg-rose-500/10'
                      : 'border-slate-800 bg-slate-900/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isSecurityAlert && <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />}
                      <span className="font-bold text-white">{log.action}</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">
                        {log.actorUsername} ({log.actorRole})
                      </span>
                      {log.target && <span className="text-amber-300">{log.target}</span>}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleString('ar-EG')}
                    </span>
                  </div>
                  {log.details && <div className="mt-1 text-[11px] text-slate-400">{log.details}</div>}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
