import { useEffect, useState } from 'react';
import {
  ArchiveRestore,
  BarChart3,
  Database,
  Link2,
  Lock,
  Palette,
  Shield,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  AnalyticsState,
  AppConfig,
  AuditLogEntry,
  AuthAccount,
  AuthRole,
  CrmConfig,
  CrmSyncLogEntry,
  InventorySnapshot,
  LeadInquiry,
  Permission,
  ShopUnit,
} from '../../types';
import { hasPermission } from '../../utils/authSecurity';
import { ConfigManagerTab } from './ConfigManagerTab';
import { DatabaseImportTab } from './DatabaseImportTab';
import { CrmIntegrationTab } from './CrmIntegrationTab';
import { AnalyticsTab } from './AnalyticsTab';
import { UsersPermissionsTab } from './UsersPermissionsTab';
import { AuditBackupTab } from './AuditBackupTab';

type AdminTab = 'config' | 'database' | 'crm' | 'analytics' | 'leads' | 'rbac' | 'audit';

interface AdminHubModalProps {
  currentRole: AuthRole;
  currentAccountId: string;
  currentDisplayName: string;
  config: AppConfig;
  isPreviewingConfig: boolean;
  shops: ShopUnit[];
  leads: LeadInquiry[];
  crmConfig: CrmConfig | null;
  syncLogs: CrmSyncLogEntry[];
  isSyncingCrm: boolean;
  analytics: AnalyticsState;
  accounts: AuthAccount[];
  auditLogs: AuditLogEntry[];
  snapshots: InventorySnapshot[];
  onPreviewConfig: (draft: AppConfig) => void;
  onCancelPreview: () => void;
  onSaveConfig: (next: AppConfig, auditNote?: string) => void;
  onResetConfig: () => void;
  onUpdateShops: (next: ShopUnit[], auditReason: string) => void;
  onUpdateCrmConfig: (next: CrmConfig) => void;
  onTestCrmConnection: () => void;
  onSyncCrmNow: () => void;
  onClearCrmLogs: () => void;
  onResetAnalytics: () => void;
  onResetAllData: () => void;
  onUpdateAccounts: (next: AuthAccount[], auditNote: string) => void;
  onCreateSnapshot: () => void;
  onRestoreSnapshot: (snap: InventorySnapshot) => void;
  onClearAuditLogs: () => void;
  onRequestConfirm: (opts: { title: string; message: string; onConfirm: () => void }) => void;
  onClose: () => void;
}

const TAB_DEFINITIONS: Array<{
  id: AdminTab;
  label: string;
  icon: typeof Palette;
  permission: Permission;
}> = [
  { id: 'config', label: 'الثيم والبراندنج (Config)', icon: Palette, permission: 'EDIT_CONFIG_THEME' },
  { id: 'database', label: 'استيراد البيانات (Excel/CSV)', icon: Database, permission: 'IMPORT_EXPORT_DB' },
  { id: 'crm', label: 'تكامل الـ CRM', icon: Link2, permission: 'MANAGE_CRM' },
  { id: 'analytics', label: 'التحليلات (Analytics)', icon: BarChart3, permission: 'VIEW_ANALYTICS' },
  { id: 'leads', label: 'العملاء والحجوزات', icon: Users, permission: 'VIEW_LEADS' },
  { id: 'rbac', label: 'الصلاحيات والظهور', icon: Shield, permission: 'MANAGE_USERS_RBAC' },
  { id: 'audit', label: 'التدقيق والنسخ الاحتياطي', icon: ArchiveRestore, permission: 'VIEW_AUDIT_LOGS' },
];

export function AdminHubModal({
  currentRole,
  currentAccountId,
  currentDisplayName,
  config,
  isPreviewingConfig,
  shops,
  leads,
  crmConfig,
  syncLogs,
  isSyncingCrm,
  analytics,
  accounts,
  auditLogs,
  snapshots,
  onPreviewConfig,
  onCancelPreview,
  onSaveConfig,
  onResetConfig,
  onUpdateShops,
  onUpdateCrmConfig,
  onTestCrmConnection,
  onSyncCrmNow,
  onClearCrmLogs,
  onResetAnalytics,
  onResetAllData,
  onUpdateAccounts,
  onCreateSnapshot,
  onRestoreSnapshot,
  onClearAuditLogs,
  onRequestConfirm,
  onClose,
}: AdminHubModalProps) {
  const allowedTabs = TAB_DEFINITIONS.filter((t) => hasPermission(currentRole, t.permission));
  const [activeTab, setActiveTab] = useState<AdminTab>(() =>
    currentRole === 'developer' ? 'config' : 'database'
  );

  // Route guard: if role loses access to current tab, jump to first permitted tab
  useEffect(() => {
    const activeDef = TAB_DEFINITIONS.find((t) => t.id === activeTab);
    if (!activeDef || !hasPermission(currentRole, activeDef.permission)) {
      if (allowedTabs[0]) setActiveTab(allowedTabs[0].id);
    }
  }, [currentRole, activeTab, allowedTabs]);

  const activeDef = TAB_DEFINITIONS.find((t) => t.id === activeTab);
  const isTabAuthorized = activeDef ? hasPermission(currentRole, activeDef.permission) : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-5 backdrop-blur-md">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-amber-400" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  {currentRole === 'developer' ? 'لوحة المطور والمالك (Developer Hub)' : 'لوحة المبيعات وقاعدة البيانات (Sales Panel)'}
                </h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    currentRole === 'developer'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  {currentDisplayName}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {currentRole === 'developer'
                  ? 'صلاحية كاملة: الثيم، الداتابيز، CRM 8x، الحسابات، التدقيق، والنسخ الاحتياطي'
                  : 'صلاحية المبيعات: إدارة الوحدات والأسعار والحجوزات وتحليلات الأداء'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-950/60 px-4 py-2.5">
          {allowedTabs.map((t) => {
            const Icon = t.icon;
            const label = t.id === 'leads' ? `العملاء (${leads.length})` : t.label;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                  activeTab === t.id
                    ? 'bg-sky-500 text-white shadow'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Body with explicit Route/Role Guard */}
        <div className="flex-1 overflow-y-auto p-5">
          {!isTabAuthorized ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Lock className="h-10 w-10 text-rose-400" />
              <h4 className="text-base font-bold text-white">غير مصرح بالوصول</h4>
              <p className="text-xs text-slate-400">هذه الواجهة مخصصة لحساب المطور/المالك فقط.</p>
            </div>
          ) : (
            <>
              {activeTab === 'config' && hasPermission(currentRole, 'EDIT_CONFIG_THEME') && (
                <ConfigManagerTab
                  config={config}
                  isPreviewing={isPreviewingConfig}
                  onPreviewConfig={onPreviewConfig}
                  onCancelPreview={onCancelPreview}
                  onSaveConfig={(next) => onSaveConfig(next, 'تحديث إعدادات الثيم والبراندنج')}
                  onResetConfig={onResetConfig}
                  onRequestConfirm={onRequestConfirm}
                />
              )}

              {activeTab === 'database' && hasPermission(currentRole, 'IMPORT_EXPORT_DB') && (
                <DatabaseImportTab
                  shops={shops}
                  config={config}
                  onUpdateShops={onUpdateShops}
                  onRequestConfirm={onRequestConfirm}
                />
              )}

              {activeTab === 'crm' && hasPermission(currentRole, 'MANAGE_CRM') && crmConfig && (
                <CrmIntegrationTab
                  crmConfig={crmConfig}
                  syncLogs={syncLogs}
                  isSyncing={isSyncingCrm}
                  onUpdateCrmConfig={onUpdateCrmConfig}
                  onTestConnection={onTestCrmConnection}
                  onSyncNow={onSyncCrmNow}
                  onClearLogs={onClearCrmLogs}
                />
              )}

              {activeTab === 'analytics' && hasPermission(currentRole, 'VIEW_ANALYTICS') && (
                <AnalyticsTab
                  analytics={analytics}
                  leads={leads}
                  onResetAnalytics={onResetAnalytics}
                />
              )}

              {activeTab === 'leads' && hasPermission(currentRole, 'VIEW_LEADS') && (
                <div className="space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                    <span className="font-bold text-white">طلبات العملاء والحجز المسجلة ({leads.length})</span>
                    {currentRole === 'developer' && (
                      <button
                        onClick={() =>
                          onRequestConfirm({
                            title: 'إعادة ضبط المخزون والطلبات',
                            message: 'سيتم حفظ نسخة احتياطية للمخزون الحالي أولاً، ثم إرجاع الوحدات للافتراضي ومسح الطلبات. هل تريد المتابعة؟',
                            onConfirm: onResetAllData,
                          })
                        }
                        className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-semibold text-rose-300 hover:bg-rose-500/20"
                      >
                        إعادة ضبط المخزون والطلبات للافتراضي
                      </button>
                    )}
                  </div>
                  {leads.length === 0 ? (
                    <div className="py-12 text-center text-slate-500">
                      لا توجد طلبات حجز مسجلة بعد.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {leads.map((lead) => (
                        <div key={lead.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-white">{lead.clientName}</span>
                              <span className="rounded bg-sky-500/20 px-2 py-0.5 font-bold text-sky-300">
                                {lead.shopCode}
                              </span>
                              {lead.syncedToCrm && (
                                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                  Synced CRM
                                </span>
                              )}
                            </div>
                            <span className="text-slate-300">{lead.phone}</span>
                          </div>
                          {lead.activityType && (
                            <div className="mt-1 text-amber-300">النشاط: {lead.activityType}</div>
                          )}
                          {lead.notes && <div className="mt-1 text-slate-400">{lead.notes}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'rbac' && hasPermission(currentRole, 'MANAGE_USERS_RBAC') && (
                <UsersPermissionsTab
                  accounts={accounts}
                  currentAccountId={currentAccountId}
                  config={config}
                  onUpdateAccounts={onUpdateAccounts}
                  onUpdateConfig={onSaveConfig}
                  onRequestConfirm={onRequestConfirm}
                />
              )}

              {activeTab === 'audit' && hasPermission(currentRole, 'VIEW_AUDIT_LOGS') && (
                <AuditBackupTab
                  auditLogs={auditLogs}
                  snapshots={snapshots}
                  onCreateSnapshot={onCreateSnapshot}
                  onRestoreSnapshot={onRestoreSnapshot}
                  onClearAuditLogs={onClearAuditLogs}
                  onRequestConfirm={onRequestConfirm}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
