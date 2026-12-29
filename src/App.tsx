import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AnalyticsState,
  AppConfig,
  AuditLogEntry,
  AuthAccount,
  AuthSession,
  CameraMode,
  CrmConfig,
  CrmSyncLogEntry,
  CustomBrandingState,
  InventorySnapshot,
  LeadInquiry,
  LightingPreset,
  MeasurePoint,
  Permission,
  ShopUnit,
  UnitCategory,
  UnitStatus,
  UserRole,
} from './types';
import { buildInitialShops } from './data/shopsData';
import {
  DEFAULT_APP_CONFIG,
  DEFAULT_CRM_CONFIG,
  applyConfigToDocument,
} from './config/defaultConfig';
import { idbGet, idbRemove, idbSet } from './utils/idb';
import { DEFAULT_ANALYTICS, trackFilterDemand, trackUnitView } from './utils/analytics';
import { syncWithCrm, testCrmConnection } from './utils/crmConnector';
import {
  buildDefaultAccounts,
  hasPermission,
  isSessionValid,
} from './utils/authSecurity';
import { MallCanvas } from './components/three/MallCanvas';
import { WALKTHROUGH_STOPS } from './components/three/CameraRig';
import { TopNavbar } from './components/ui/TopNavbar';
import { SidebarFilters } from './components/ui/SidebarFilters';
import { UnitDetailsDrawer } from './components/ui/UnitDetailsDrawer';
import { BottomToolbar } from './components/ui/BottomToolbar';
import { MiniFloorPlan } from './components/ui/MiniFloorPlan';
import { SmartMatchModal } from './components/ui/SmartMatchModal';
import { CompareModal } from './components/ui/CompareModal';
import { ArPreviewModal } from './components/ui/ArPreviewModal';
import { AdminLoginModal } from './components/ui/AdminLoginModal';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { GlbUploadModal, InquiryModal, LocationModal } from './components/ui/Modals';
import { AdminHubModal } from './components/admin/AdminHubModal';

const STORAGE_SHOPS_KEY = 'solaria_3d_shops_v2';
const STORAGE_LEADS_KEY = 'solaria_3d_leads_v2';
const STORAGE_CONFIG_KEY = 'solaria_3d_config_v2';
const STORAGE_CRM_KEY = 'solaria_3d_crm_v2';
const STORAGE_CRM_LOGS_KEY = 'solaria_3d_crm_logs_v2';
const STORAGE_ANALYTICS_KEY = 'solaria_3d_analytics_v2';
const STORAGE_FAVS_KEY = 'solaria_3d_favs_v2';
const STORAGE_ACCOUNTS_KEY = 'solaria_3d_accounts_v3';
const STORAGE_AUDIT_KEY = 'solaria_3d_audit_v3';
const STORAGE_SNAPSHOTS_KEY = 'solaria_3d_snapshots_v3';
const SESSION_AUTH_KEY = 'solaria_3d_session_v3';

export default function App() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [previewConfig, setPreviewConfig] = useState<AppConfig | null>(null);
  const activeConfig = previewConfig ?? config;

  const [shops, setShops] = useState<ShopUnit[]>(() => buildInitialShops());
  const [leads, setLeads] = useState<LeadInquiry[]>([]);
  const [crmConfig, setCrmConfig] = useState<CrmConfig>(DEFAULT_CRM_CONFIG);
  const [syncLogs, setSyncLogs] = useState<CrmSyncLogEntry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsState>(DEFAULT_ANALYTICS);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [compareIds, setCompareIds] = useState<Set<number>>(new Set());

  // 3-Tier RBAC + Audit + Backup Snapshots
  const [accounts, setAccounts] = useState<AuthAccount[]>([]);
  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      return isSessionValid(parsed) ? parsed : null;
    } catch {
      return null;
    }
  });
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [snapshots, setSnapshots] = useState<InventorySnapshot[]>([]);

  const currentRole: UserRole = isSessionValid(session) ? session.role : 'visitor';

  const [isHydrated, setIsHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [lighting, setLighting] = useState<LightingPreset>('day');
  const [showUnitLabels, setShowUnitLabels] = useState(false);
  const [showFootfallArrows, setShowFootfallArrows] = useState(true);
  const [isArchVizMode, setIsArchVizMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [heroDismissed, setHeroDismissed] = useState(false);

  // Modals & Confirmation
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminHub, setShowAdminHub] = useState(false);
  const [isSyncingCrm, setIsSyncingCrm] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Walkthrough & Measure Tool
  const [walkthroughIndex, setWalkthroughIndex] = useState(0);
  const [walkthroughPlaying, setWalkthroughPlaying] = useState(true);
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<MeasurePoint[]>([]);
  const [cameraTelemetry, setCameraTelemetry] = useState({ x: 0, z: 74, angleRad: Math.PI });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<UnitStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<UnitCategory | 'all'>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [onlyOutdoor, setOnlyOutdoor] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Storefront customizer
  const [customBranding, setCustomBranding] = useState<CustomBrandingState>({
    brandName: '',
    theme: 'modern',
    signColor: '#0284c7',
    showOutdoorSeating: true,
    showInteriorFitout: true,
  });

  // Modals
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showGlbModal, setShowGlbModal] = useState(false);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [showSmartMatch, setShowSmartMatch] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showArModal, setShowArModal] = useState(false);

  // Custom GLB Upload
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [detectedMeshes, setDetectedMeshes] = useState<string[]>([]);

  const appendAudit = useCallback(
    (
      action: string,
      opts?: { target?: string; details?: string; overrideActor?: { username: string; role: UserRole } }
    ) => {
      const actorUsername = opts?.overrideActor?.username ?? session?.username ?? 'visitor';
      const actorRole = opts?.overrideActor?.role ?? currentRole;
      const entry: AuditLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        actorUsername,
        actorRole,
        action,
        target: opts?.target,
        details: opts?.details,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 200));
    },
    [session, currentRole]
  );

  const createInventorySnapshot = useCallback(
    (reason: string, sourceShops?: ShopUnit[]) => {
      const list = sourceShops ?? shops;
      const snap: InventorySnapshot = {
        id: `snap-${Date.now()}`,
        createdAt: new Date().toISOString(),
        createdBy: session?.username ?? 'system',
        reason,
        unitsCount: list.length,
        shops: list,
      };
      setSnapshots((prev) => [snap, ...prev].slice(0, 15));
    },
    [shops, session]
  );

  const assertPerm = useCallback(
    (perm: Permission, actionName: string): boolean => {
      if (hasPermission(currentRole, perm)) return true;
      appendAudit('UNAUTHORIZED_ATTEMPT', {
        target: perm,
        details: `محاولة تنفيذ "${actionName}" بدون صلاحية`,
      });
      return false;
    },
    [currentRole, appendAudit]
  );

  // Initial hydration from IndexedDB / localStorage
  useEffect(() => {
    let active = true;
    (async () => {
      const [
        savedCfg,
        savedShops,
        savedLeads,
        savedCrm,
        savedLogs,
        savedAnalytics,
        savedFavs,
        savedAccounts,
        savedAudit,
        savedSnapshots,
      ] = await Promise.all([
        idbGet<AppConfig>(STORAGE_CONFIG_KEY),
        idbGet<ShopUnit[]>(STORAGE_SHOPS_KEY),
        idbGet<LeadInquiry[]>(STORAGE_LEADS_KEY),
        idbGet<CrmConfig>(STORAGE_CRM_KEY),
        idbGet<CrmSyncLogEntry[]>(STORAGE_CRM_LOGS_KEY),
        idbGet<AnalyticsState>(STORAGE_ANALYTICS_KEY),
        idbGet<number[]>(STORAGE_FAVS_KEY),
        idbGet<AuthAccount[]>(STORAGE_ACCOUNTS_KEY),
        idbGet<AuditLogEntry[]>(STORAGE_AUDIT_KEY),
        idbGet<InventorySnapshot[]>(STORAGE_SNAPSHOTS_KEY),
      ]);

      if (!active) return;
      if (savedCfg) {
        setConfig({
          ...DEFAULT_APP_CONFIG,
          ...savedCfg,
          visibility: {
            ...DEFAULT_APP_CONFIG.visibility,
            ...(savedCfg.visibility ?? {}),
          },
        });
      }
      if (savedShops && savedShops.length > 0) setShops(savedShops);
      if (savedLeads) setLeads(savedLeads);
      if (savedCrm) setCrmConfig(savedCrm);
      if (savedLogs) setSyncLogs(savedLogs);
      if (savedAnalytics) setAnalytics(savedAnalytics);
      if (savedFavs) setFavoriteIds(new Set(savedFavs));
      if (savedAudit) setAuditLogs(savedAudit);
      if (savedSnapshots) setSnapshots(savedSnapshots);

      if (savedAccounts && savedAccounts.length > 0) {
        setAccounts(savedAccounts);
      } else {
        const defaults = await buildDefaultAccounts();
        if (active) setAccounts(defaults);
      }

      const hash = window.location.hash;
      const unitMatch = hash.match(/unit=([^&]+)/i);
      if (unitMatch) {
        const targetCode = decodeURIComponent(unitMatch[1]).toUpperCase();
        const source = savedShops && savedShops.length > 0 ? savedShops : buildInitialShops();
        const found = source.find((u) => u.code.toUpperCase() === targetCode);
        if (found) setSelectedId(found.id);
      }

      setIsHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Apply live CSS variables & RTL/lang from activeConfig
  useEffect(() => {
    applyConfigToDocument(activeConfig);
  }, [activeConfig]);

  // Persist states after hydration
  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_CONFIG_KEY, config);
  }, [config, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_SHOPS_KEY, shops);
  }, [shops, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_LEADS_KEY, leads);
  }, [leads, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_CRM_KEY, crmConfig);
  }, [crmConfig, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_CRM_LOGS_KEY, syncLogs.slice(0, 40));
  }, [syncLogs, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_ANALYTICS_KEY, analytics);
  }, [analytics, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_FAVS_KEY, Array.from(favoriteIds));
  }, [favoriteIds, isHydrated]);

  useEffect(() => {
    if (isHydrated && accounts.length > 0) idbSet(STORAGE_ACCOUNTS_KEY, accounts);
  }, [accounts, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_AUDIT_KEY, auditLogs);
  }, [auditLogs, isHydrated]);

  useEffect(() => {
    if (isHydrated) idbSet(STORAGE_SNAPSHOTS_KEY, snapshots);
  }, [snapshots, isHydrated]);

  // Periodic Session Expiry Check
  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      if (!isSessionValid(session)) {
        appendAudit('SESSION_EXPIRED', {
          overrideActor: { username: session.username, role: session.role },
          details: 'انتهت مدة الجلسة تلقائياً',
        });
        setSession(null);
        setShowAdminHub(false);
        setPreviewConfig(null);
        try {
          sessionStorage.removeItem(SESSION_AUTH_KEY);
        } catch {
          // ignore
        }
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [session, appendAudit]);

  // Online / Offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Walkthrough Auto-Play
  useEffect(() => {
    if (cameraMode !== 'walkthrough' || !walkthroughPlaying) return;
    const timer = setInterval(() => {
      setWalkthroughIndex((i) => (i + 1) % WALKTHROUGH_STOPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [cameraMode, walkthroughPlaying]);

  // CRM Sync Runner (Developer only)
  const handleRunCrmSync = useCallback(async () => {
    if (isSyncingCrm) return;
    if (!assertPerm('MANAGE_CRM', 'مزامنة CRM')) return;
    setIsSyncingCrm(true);
    try {
      const res = await syncWithCrm(crmConfig, shops, leads);
      setShops(res.updatedShops);
      setLeads(res.updatedLeads);
      setSyncLogs((prev) => [...res.logs, ...prev].slice(0, 40));
      appendAudit('CRM_SYNC', { details: res.logs.map((l) => l.message).join(' | ') });
    } finally {
      setIsSyncingCrm(false);
    }
  }, [crmConfig, shops, leads, isSyncingCrm, assertPerm, appendAudit]);

  // Optional CRM Auto-sync interval (Developer session active)
  useEffect(() => {
    if (currentRole !== 'developer') return;
    if (!crmConfig.enabled || !crmConfig.autoSync || !crmConfig.baseUrl.trim()) return;
    const ms = Math.max(1, crmConfig.intervalMinutes) * 60 * 1000;
    const timer = setInterval(() => {
      handleRunCrmSync();
    }, ms);
    return () => clearInterval(timer);
  }, [currentRole, crmConfig.enabled, crmConfig.autoSync, crmConfig.intervalMinutes, crmConfig.baseUrl, handleRunCrmSync]);

  // Role-filtered visible units (hides private units from visitors by default)
  const visibleShops = useMemo(() => {
    if (currentRole !== 'visitor' || activeConfig.visibility.showHiddenUnitsToVisitors) {
      return shops;
    }
    return shops.filter((s) => !s.isHiddenFromVisitors);
  }, [shops, currentRole, activeConfig.visibility.showHiddenUnitsToVisitors]);

  const showPublicPrices =
    currentRole !== 'visitor' || activeConfig.visibility.showPublicPricesToVisitors;

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleShops.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (floorFilter !== 'all' && s.floor !== floorFilter) return false;
      if (onlyOutdoor && s.outdoorArea <= 0) return false;
      if (onlyFavorites && !favoriteIds.has(s.id)) return false;
      if (
        q &&
        !s.code.toLowerCase().includes(q) &&
        !String(s.id).includes(q) &&
        !s.zone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    visibleShops,
    searchQuery,
    statusFilter,
    categoryFilter,
    floorFilter,
    onlyOutdoor,
    onlyFavorites,
    favoriteIds,
  ]);

  const filteredIds = useMemo(
    () => new Set(filteredShops.map((s) => s.id)),
    [filteredShops]
  );

  const selectedUnit = useMemo(
    () => visibleShops.find((s) => s.id === selectedId) ?? null,
    [visibleShops, selectedId]
  );

  const comparedUnits = useMemo(
    () => visibleShops.filter((s) => compareIds.has(s.id)),
    [visibleShops, compareIds]
  );

  const handleSelectUnit = (unit: ShopUnit) => {
    setSelectedId(unit.id);
    setAnalytics((prev) => trackUnitView(prev, unit.code));
    if (cameraMode === 'top' || cameraMode === 'walkthrough') {
      setCameraMode('orbit');
    }
    if (window.innerWidth < 1200) {
      setSidebarOpen(false);
    }
  };

  const handleToggleFavorite = (id: number) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setAnalytics((prev) => ({
      ...prev,
      favoriteActions: prev.favoriteActions + 1,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleCompare = (id: number) => {
    setCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 4) next.add(id);
      return next;
    });
    setAnalytics((prev) => ({
      ...prev,
      compareActions: prev.compareActions + 1,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleUpdateUnitStatus = (id: number, status: UnitStatus) => {
    if (!assertPerm('EDIT_UNITS', 'تعديل حالة وحدة')) return;
    const target = shops.find((s) => s.id === id);
    setShops((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    if (target) {
      appendAudit('UPDATE_UNIT_STATUS', {
        target: target.code,
        details: `${target.status} -> ${status}`,
      });
    }
  };

  const handleUpdateUnitPrice = (id: number, pricePerSqm: number) => {
    if (!assertPerm('EDIT_UNITS', 'تعديل سعر وحدة')) return;
    const target = shops.find((s) => s.id === id);
    setShops((prev) => prev.map((s) => (s.id === id ? { ...s, pricePerSqm } : s)));
    if (target) {
      appendAudit('UPDATE_UNIT_PRICE', {
        target: target.code,
        details: `${target.pricePerSqm} -> ${pricePerSqm}`,
      });
    }
  };

  const handleUpdateUnitInternal = (
    id: number,
    patch: Partial<Pick<ShopUnit, 'internalPricePerSqm' | 'internalNotes' | 'isHiddenFromVisitors'>>
  ) => {
    if (!assertPerm('EDIT_UNITS', 'تعديل البيانات الداخلية للوحدة')) return;
    const target = shops.find((s) => s.id === id);
    setShops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    if (target) {
      appendAudit('UPDATE_UNIT_INTERNAL', {
        target: target.code,
        details: Object.keys(patch).join(', '),
      });
    }
  };

  const handleAddInquiry = (
    data: Omit<LeadInquiry, 'id' | 'createdAt' | 'shopId' | 'shopCode'>
  ) => {
    if (!selectedUnit) return;
    const newLead: LeadInquiry = {
      id: `${Date.now()}`,
      shopId: selectedUnit.id,
      shopCode: selectedUnit.code,
      createdAt: new Date().toISOString(),
      ...data,
    };
    setLeads((prev) => [newLead, ...prev]);
    appendAudit('NEW_INQUIRY', { target: selectedUnit.code, details: data.clientName });
  };

  const handleMeasurePick = (pt: MeasurePoint) => {
    setMeasurePoints((prev) => (prev.length >= 2 ? [pt] : [...prev, pt]));
  };

  const handleUploadGlb = (file: File) => {
    if (!assertPerm('EDIT_CONFIG_THEME', 'رفع موديل GLB')) return;
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    const url = URL.createObjectURL(file);
    setCustomGlbUrl(url);
    appendAudit('UPLOAD_GLB', { target: file.name });
  };

  const handleResetGlb = () => {
    if (!assertPerm('EDIT_CONFIG_THEME', 'إزالة موديل GLB')) return;
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(null);
    setDetectedMeshes([]);
  };

  const handleImportShops = (next: ShopUnit[], auditReason: string) => {
    if (!assertPerm('IMPORT_EXPORT_DB', 'استيراد بيانات الوحدات')) return;
    createInventorySnapshot(`قبل ${auditReason}`, shops);
    setShops(next);
    appendAudit('IMPORT_DATABASE', {
      target: `${next.length} وحدة`,
      details: auditReason,
    });
  };

  const handleRestoreSnapshot = (snap: InventorySnapshot) => {
    if (!assertPerm('MANAGE_BACKUPS', 'استرجاع نسخة احتياطية')) return;
    createInventorySnapshot('حفظ تلقائي قبل الاسترجاع', shops);
    setShops(snap.shops);
    appendAudit('RESTORE_SNAPSHOT', {
      target: snap.reason,
      details: `تم استرجاع ${snap.unitsCount} وحدة`,
    });
  };

  const handleResetAllData = () => {
    if (!assertPerm('MANAGE_BACKUPS', 'إعادة ضبط المخزون والطلبات')) return;
    createInventorySnapshot('قبل إعادة الضبط الافتراضي', shops);
    setShops(buildInitialShops());
    setLeads([]);
    idbRemove(STORAGE_SHOPS_KEY);
    idbRemove(STORAGE_LEADS_KEY);
    appendAudit('RESET_INVENTORY_AND_LEADS');
  };

  const handleSaveConfig = (next: AppConfig, auditNote?: string) => {
    if (!assertPerm('EDIT_CONFIG_THEME', 'تعديل الثيم والـ Config')) return;
    setConfig(next);
    setPreviewConfig(null);
    appendAudit('UPDATE_CONFIG', { details: auditNote ?? next.projectNameAr });
  };

  const handleResetConfig = () => {
    if (!assertPerm('EDIT_CONFIG_THEME', 'إعادة ضبط Config')) return;
    setConfig(DEFAULT_APP_CONFIG);
    setPreviewConfig(null);
    idbRemove(STORAGE_CONFIG_KEY);
    appendAudit('RESET_CONFIG');
  };

  const handleUpdateAccounts = (next: AuthAccount[], auditNote: string) => {
    if (!assertPerm('MANAGE_USERS_RBAC', 'إدارة الحسابات والصلاحيات')) return;
    setAccounts(next);
    appendAudit('UPDATE_RBAC_ACCOUNTS', { details: auditNote });
  };

  const handleTestCrm = async () => {
    if (!assertPerm('MANAGE_CRM', 'اختبار اتصال CRM')) return;
    setIsSyncingCrm(true);
    try {
      const log = await testCrmConnection(crmConfig);
      setSyncLogs((prev) => [log, ...prev].slice(0, 40));
      appendAudit('CRM_TEST_CONNECTION', { details: `${log.status}: ${log.message}` });
    } finally {
      setIsSyncingCrm(false);
    }
  };

  const handleLogout = () => {
    if (session) {
      appendAudit('LOGOUT', {
        overrideActor: { username: session.username, role: session.role },
      });
    }
    setSession(null);
    setShowAdminHub(false);
    setPreviewConfig(null);
    try {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100 select-none">
      {/* Top Bar */}
      <TopNavbar
        shops={visibleShops}
        config={activeConfig}
        currentRole={currentRole}
        session={session}
        isOnline={isOnline}
        hasCustomGlb={Boolean(customGlbUrl)}
        compareCount={compareIds.size}
        favoritesCount={favoriteIds.size}
        onlyFavorites={onlyFavorites}
        onToggleOnlyFavorites={() => setOnlyFavorites((v) => !v)}
        onOpenSmartMatch={() => setShowSmartMatch(true)}
        onOpenCompare={() => setShowCompareModal(true)}
        onOpenLocation={() => setShowLocationModal(true)}
        onOpenGlbModal={() => setShowGlbModal(true)}
        onAdminButtonClick={() => {
          if (currentRole !== 'visitor') setShowAdminHub(true);
          else setShowAdminLogin(true);
        }}
        onLogout={handleLogout}
      />

      {/* Config Preview Banner (Developer only) */}
      {previewConfig && currentRole === 'developer' && (
        <div className="z-20 flex items-center justify-between bg-amber-500 px-4 py-1.5 text-xs font-bold text-slate-950">
          <span>وضع معاينة الثيم والإعدادات الجديدة (غير محفوظ بعد)</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPreviewConfig(null)}
              className="rounded-lg bg-slate-950/20 px-3 py-1 text-slate-950 hover:bg-slate-950/30"
            >
              إلغاء
            </button>
            <button
              onClick={() => handleSaveConfig(previewConfig, 'اعتماد معاينة Config مستورد')}
              className="rounded-lg bg-slate-950 px-3 py-1 text-white"
            >
              اعتماد وحفظ
            </button>
          </div>
        </div>
      )}

      {/* Optional Hero Overview Banner driven by Config */}
      {activeConfig.hero.enabled && !heroDismissed && (
        <div className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-gradient-to-l from-slate-900 via-slate-900 to-sky-950/70 px-4 py-2 text-xs">
          <div>
            <strong className="text-sky-300">
              {activeConfig.rtl ? activeConfig.hero.titleAr : activeConfig.hero.titleEn}
            </strong>
            <span className="mx-2 text-slate-500">•</span>
            <span className="text-slate-300">
              {activeConfig.rtl ? activeConfig.hero.subtitleAr : activeConfig.hero.subtitleEn}
            </span>
          </div>
          <button
            onClick={() => setHeroDismissed(true)}
            className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* Main 3D Viewport */}
      <main className="relative flex-1 overflow-hidden">
        <MallCanvas
          shops={visibleShops}
          filteredIds={filteredIds}
          selectedUnit={selectedUnit}
          cameraMode={cameraMode}
          lighting={lighting}
          showUnitLabels={showUnitLabels}
          showFootfallArrows={showFootfallArrows}
          isArchVizMode={isArchVizMode}
          customBranding={customBranding}
          customGlbUrl={customGlbUrl}
          projectTitle={activeConfig.projectNameEn}
          statusColors={{
            available: activeConfig.colors.statusAvailable,
            reserved: activeConfig.colors.statusReserved,
            sold: activeConfig.colors.statusSold,
          }}
          walkthroughIndex={walkthroughIndex}
          measureMode={measureMode}
          measurePoints={measurePoints}
          onMeasurePick={handleMeasurePick}
          onCameraTelemetry={(x, z, angleRad) => setCameraTelemetry({ x, z, angleRad })}
          onSelectUnit={handleSelectUnit}
          onGlbMeshesDetected={setDetectedMeshes}
        />

        {/* 2D Mini Floor Plan */}
        {!selectedUnit && (
          <MiniFloorPlan
            shops={visibleShops}
            selectedId={selectedId}
            cameraTelemetry={cameraTelemetry}
            config={activeConfig}
            isOpen={showMiniMap}
            onToggle={() => setShowMiniMap((v) => !v)}
            onSelectUnit={handleSelectUnit}
          />
        )}

        {/* Quick Hint Pill */}
        {!selectedUnit && !measureMode && (
          <div className="pointer-events-none fixed left-1/2 top-20 z-10 hidden -translate-x-1/2 rounded-full border border-slate-700/70 bg-slate-950/75 px-4 py-1.5 text-xs text-slate-300 backdrop-blur-md md:block">
            اضغط على أي محل في المول الـ 3D لمعاينة التفاصيل وتجربة البراند بتاعك
          </div>
        )}

        {/* Right Sidebar (Directory & Filters) */}
        <SidebarFilters
          shops={visibleShops}
          filteredShops={filteredShops}
          config={activeConfig}
          showPrices={showPublicPrices}
          selectedId={selectedId}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          categoryFilter={categoryFilter}
          floorFilter={floorFilter}
          onlyOutdoor={onlyOutdoor}
          favoriteIds={favoriteIds}
          compareIds={compareIds}
          isOpen={sidebarOpen}
          onToggleOpen={() => setSidebarOpen((v) => !v)}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={(st) => {
            setStatusFilter(st);
            if (st !== 'all') setAnalytics((p) => trackFilterDemand(p, `status:${st}`));
          }}
          onCategoryFilterChange={(cat) => {
            setCategoryFilter(cat);
            if (cat !== 'all') setAnalytics((p) => trackFilterDemand(p, `category:${cat}`));
          }}
          onFloorFilterChange={(fl) => {
            setFloorFilter(fl);
            if (fl !== 'all') setAnalytics((p) => trackFilterDemand(p, `floor:${fl}`));
          }}
          onOnlyOutdoorChange={(val) => {
            setOnlyOutdoor(val);
            if (val) setAnalytics((p) => trackFilterDemand(p, 'outdoor:true'));
          }}
          onToggleFavorite={handleToggleFavorite}
          onToggleCompare={handleToggleCompare}
          onSelectUnit={handleSelectUnit}
        />

        {/* Left Drawer (Unit Details & 3D Customizer) */}
        <UnitDetailsDrawer
          unit={selectedUnit}
          config={activeConfig}
          currentRole={currentRole}
          isFavorite={selectedUnit ? favoriteIds.has(selectedUnit.id) : false}
          isCompared={selectedUnit ? compareIds.has(selectedUnit.id) : false}
          customBranding={customBranding}
          onClose={() => {
            setSelectedId(null);
            setCameraMode('orbit');
          }}
          onToggleFavorite={handleToggleFavorite}
          onToggleCompare={handleToggleCompare}
          onBrandingChange={setCustomBranding}
          onCameraModeChange={setCameraMode}
          onUpdateUnitStatus={handleUpdateUnitStatus}
          onUpdateUnitPrice={handleUpdateUnitPrice}
          onUpdateUnitInternal={handleUpdateUnitInternal}
          onOpenInquiry={() => setShowInquiryModal(true)}
          onOpenAr={() => setShowArModal(true)}
          onRecordShare={() =>
            setAnalytics((p) => ({
              ...p,
              shareActions: p.shareActions + 1,
              lastUpdated: new Date().toISOString(),
            }))
          }
        />

        {/* Bottom Floating Camera, Walkthrough, Measure & Lighting Controls */}
        <BottomToolbar
          cameraMode={cameraMode}
          lighting={lighting}
          showUnitLabels={showUnitLabels}
          showFootfallArrows={showFootfallArrows}
          isArchVizMode={isArchVizMode}
          hasSelectedUnit={Boolean(selectedUnit)}
          measureMode={measureMode}
          measurePointsCount={measurePoints.length}
          showMiniMap={showMiniMap}
          walkthroughIndex={walkthroughIndex}
          walkthroughPlaying={walkthroughPlaying}
          onCameraModeChange={(m) => {
            setCameraMode(m);
            if (m === 'walkthrough') setWalkthroughPlaying(true);
          }}
          onLightingChange={setLighting}
          onToggleLabels={() => setShowUnitLabels((v) => !v)}
          onToggleArrows={() => setShowFootfallArrows((v) => !v)}
          onToggleArchViz={() => setIsArchVizMode((v) => !v)}
          onToggleMeasureMode={() => {
            setMeasureMode((v) => !v);
            setMeasurePoints([]);
          }}
          onClearMeasure={() => setMeasurePoints([])}
          onToggleMiniMap={() => setShowMiniMap((v) => !v)}
          onWalkthroughPrev={() =>
            setWalkthroughIndex((i) => (i - 1 + WALKTHROUGH_STOPS.length) % WALKTHROUGH_STOPS.length)
          }
          onWalkthroughNext={() =>
            setWalkthroughIndex((i) => (i + 1) % WALKTHROUGH_STOPS.length)
          }
          onWalkthroughTogglePlay={() => setWalkthroughPlaying((v) => !v)}
        />
      </main>

      {/* Modals */}
      {showLocationModal && (
        <LocationModal config={activeConfig} onClose={() => setShowLocationModal(false)} />
      )}

      {showGlbModal && currentRole === 'developer' && (
        <GlbUploadModal
          hasCustomGlb={Boolean(customGlbUrl)}
          detectedMeshes={detectedMeshes}
          onUploadFile={handleUploadGlb}
          onResetDefault={handleResetGlb}
          onClose={() => setShowGlbModal(false)}
        />
      )}

      {showInquiryModal && selectedUnit && (
        <InquiryModal
          unit={selectedUnit}
          onSubmit={handleAddInquiry}
          onClose={() => setShowInquiryModal(false)}
        />
      )}

      {showSmartMatch && (
        <SmartMatchModal
          shops={visibleShops}
          config={activeConfig}
          showPrices={showPublicPrices}
          onSelectUnit={handleSelectUnit}
          onRecordMatch={(crit) => {
            setAnalytics((p) => {
              const next = trackFilterDemand(p, `smart:${crit}`);
              return { ...next, smartMatchSearches: next.smartMatchSearches + 1 };
            });
          }}
          onClose={() => setShowSmartMatch(false)}
        />
      )}

      {showCompareModal && (
        <CompareModal
          units={comparedUnits}
          config={activeConfig}
          showPrices={showPublicPrices}
          onRemove={(id) =>
            setCompareIds((prev) => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            })
          }
          onSelectUnit={handleSelectUnit}
          onClose={() => setShowCompareModal(false)}
        />
      )}

      {showArModal && (
        <ArPreviewModal unit={selectedUnit} onClose={() => setShowArModal(false)} />
      )}

      {showAdminLogin && (
        <AdminLoginModal
          accounts={accounts}
          sessionTimeoutMinutes={activeConfig.sessionTimeoutMinutes}
          onSuccess={(newSession) => {
            setSession(newSession);
            setShowAdminLogin(false);
            setShowAdminHub(true);
            try {
              sessionStorage.setItem(SESSION_AUTH_KEY, JSON.stringify(newSession));
            } catch {
              // ignore
            }
            appendAudit('LOGIN_SUCCESS', {
              overrideActor: { username: newSession.username, role: newSession.role },
              details: `دخول إلى ${newSession.role}`,
            });
          }}
          onFailedAttempt={(uname, reason) => {
            appendAudit('LOGIN_FAILED', {
              overrideActor: { username: uname || 'unknown', role: 'visitor' },
              details: reason,
            });
          }}
          onClose={() => setShowAdminLogin(false)}
        />
      )}

      {showAdminHub && currentRole !== 'visitor' && session && (
        <AdminHubModal
          currentRole={session.role}
          currentAccountId={session.accountId}
          currentDisplayName={session.displayName}
          config={activeConfig}
          isPreviewingConfig={Boolean(previewConfig)}
          shops={shops}
          leads={leads}
          crmConfig={currentRole === 'developer' ? crmConfig : null}
          syncLogs={currentRole === 'developer' ? syncLogs : []}
          isSyncingCrm={isSyncingCrm}
          analytics={analytics}
          accounts={currentRole === 'developer' ? accounts : []}
          auditLogs={currentRole === 'developer' ? auditLogs : []}
          snapshots={currentRole === 'developer' ? snapshots : []}
          onPreviewConfig={(draft) => {
            if (assertPerm('EDIT_CONFIG_THEME', 'معاينة Config')) setPreviewConfig(draft);
          }}
          onCancelPreview={() => setPreviewConfig(null)}
          onSaveConfig={handleSaveConfig}
          onResetConfig={handleResetConfig}
          onUpdateShops={handleImportShops}
          onUpdateCrmConfig={(next) => {
            if (!assertPerm('MANAGE_CRM', 'تحديث إعدادات CRM')) return;
            setCrmConfig(next);
            appendAudit('UPDATE_CRM_CONFIG', { details: `Preset: ${next.preset}, Enabled: ${next.enabled}` });
          }}
          onTestCrmConnection={handleTestCrm}
          onSyncCrmNow={handleRunCrmSync}
          onClearCrmLogs={() => {
            if (assertPerm('MANAGE_CRM', 'مسح سجل CRM')) setSyncLogs([]);
          }}
          onResetAnalytics={() => {
            if (!assertPerm('VIEW_ANALYTICS', 'تصفير التحليلات')) return;
            setAnalytics(DEFAULT_ANALYTICS);
            appendAudit('RESET_ANALYTICS');
          }}
          onResetAllData={handleResetAllData}
          onUpdateAccounts={handleUpdateAccounts}
          onCreateSnapshot={() => {
            if (!assertPerm('MANAGE_BACKUPS', 'نسخة احتياطية يدوية')) return;
            createInventorySnapshot('نسخة احتياطية يدوية', shops);
            appendAudit('CREATE_MANUAL_SNAPSHOT', { target: `${shops.length} وحدة` });
          }}
          onRestoreSnapshot={handleRestoreSnapshot}
          onClearAuditLogs={() => {
            if (assertPerm('VIEW_AUDIT_LOGS', 'مسح سجل التدقيق')) setAuditLogs([]);
          }}
          onRequestConfirm={(opts) => setConfirmState(opts)}
          onClose={() => setShowAdminHub(false)}
        />
      )}

      {confirmState && (
        <ConfirmModal
          title={confirmState.title}
          message={confirmState.message}
          onConfirm={() => {
            const fn = confirmState.onConfirm;
            setConfirmState(null);
            fn();
          }}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </div>
  );
}
