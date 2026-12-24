import { useEffect, useMemo, useState } from 'react';
import {
  CameraMode,
  CustomBrandingState,
  LeadInquiry,
  LightingPreset,
  ShopUnit,
  UnitCategory,
  UnitStatus,
} from './types';
import { buildInitialShops } from './data/shopsData';
import { MallCanvas } from './components/three/MallCanvas';
import { TopNavbar } from './components/ui/TopNavbar';
import { SidebarFilters } from './components/ui/SidebarFilters';
import { UnitDetailsDrawer } from './components/ui/UnitDetailsDrawer';
import { BottomToolbar } from './components/ui/BottomToolbar';
import {
  GlbUploadModal,
  InquiryModal,
  LeadsAdminModal,
  LocationModal,
} from './components/ui/Modals';

const STORAGE_SHOPS_KEY = 'solaria_3d_shops_v1';
const STORAGE_LEADS_KEY = 'solaria_3d_leads_v1';

export default function App() {
  const [shops, setShops] = useState<ShopUnit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHOPS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return buildInitialShops();
  });

  const [leads, setLeads] = useState<LeadInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LEADS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [lighting, setLighting] = useState<LightingPreset>('day');
  const [showUnitLabels, setShowUnitLabels] = useState(false);
  const [showFootfallArrows, setShowFootfallArrows] = useState(true);
  const [isArchVizMode, setIsArchVizMode] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<UnitStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<UnitCategory | 'all'>('all');
  const [onlyOutdoor, setOnlyOutdoor] = useState(false);

  // Storefront customizer ("الحنكشة")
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
  const [showLeadsModal, setShowLeadsModal] = useState(false);

  // Custom GLB Upload
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [detectedMeshes, setDetectedMeshes] = useState<string[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHOPS_KEY, JSON.stringify(shops));
    } catch {
      // ignore
    }
  }, [shops]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LEADS_KEY, JSON.stringify(leads));
    } catch {
      // ignore
    }
  }, [leads]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shops.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (onlyOutdoor && s.outdoorArea <= 0) return false;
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
  }, [shops, searchQuery, statusFilter, categoryFilter, onlyOutdoor]);

  const filteredIds = useMemo(
    () => new Set(filteredShops.map((s) => s.id)),
    [filteredShops]
  );

  const selectedUnit = useMemo(
    () => shops.find((s) => s.id === selectedId) ?? null,
    [shops, selectedId]
  );

  const handleSelectUnit = (unit: ShopUnit) => {
    setSelectedId(unit.id);
    if (cameraMode === 'top') {
      setCameraMode('orbit');
    }
    if (window.innerWidth < 1200) {
      setSidebarOpen(false);
    }
  };

  const handleUpdateUnitStatus = (id: number, status: UnitStatus) => {
    setShops((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  };

  const handleUpdateUnitPrice = (id: number, pricePerSqm: number) => {
    setShops((prev) => prev.map((s) => (s.id === id ? { ...s, pricePerSqm } : s)));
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
  };

  const handleUploadGlb = (file: File) => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    const url = URL.createObjectURL(file);
    setCustomGlbUrl(url);
  };

  const handleResetGlb = () => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(null);
    setDetectedMeshes([]);
  };

  const handleResetData = () => {
    const fresh = buildInitialShops();
    setShops(fresh);
    setLeads([]);
    localStorage.removeItem(STORAGE_SHOPS_KEY);
    localStorage.removeItem(STORAGE_LEADS_KEY);
  };

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100 select-none">
      {/* Top Bar */}
      <TopNavbar
        shops={shops}
        isAdminMode={isAdminMode}
        hasCustomGlb={Boolean(customGlbUrl)}
        leadsCount={leads.length}
        onToggleAdmin={() => setIsAdminMode((v) => !v)}
        onOpenLocation={() => setShowLocationModal(true)}
        onOpenGlbModal={() => setShowGlbModal(true)}
        onOpenLeadsModal={() => setShowLeadsModal(true)}
      />

      {/* Main 3D Viewport */}
      <main className="relative flex-1 overflow-hidden">
        <MallCanvas
          shops={shops}
          filteredIds={filteredIds}
          selectedUnit={selectedUnit}
          cameraMode={cameraMode}
          lighting={lighting}
          showUnitLabels={showUnitLabels}
          showFootfallArrows={showFootfallArrows}
          isArchVizMode={isArchVizMode}
          customBranding={customBranding}
          customGlbUrl={customGlbUrl}
          onSelectUnit={handleSelectUnit}
          onGlbMeshesDetected={setDetectedMeshes}
        />

        {/* Quick Hint Pill when no shop selected */}
        {!selectedUnit && (
          <div className="pointer-events-none fixed left-1/2 top-20 z-10 -translate-x-1/2 rounded-full border border-slate-700/70 bg-slate-950/75 px-4 py-1.5 text-xs text-slate-300 backdrop-blur-md">
            اضغط على أي محل في المول الـ 3D لمعاينة التفاصيل وتجربة البراند بتاعك
          </div>
        )}

        {/* Right Sidebar (Directory & Filters) */}
        <SidebarFilters
          shops={shops}
          filteredShops={filteredShops}
          selectedId={selectedId}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          categoryFilter={categoryFilter}
          onlyOutdoor={onlyOutdoor}
          isOpen={sidebarOpen}
          onToggleOpen={() => setSidebarOpen((v) => !v)}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={setStatusFilter}
          onCategoryFilterChange={setCategoryFilter}
          onOnlyOutdoorChange={setOnlyOutdoor}
          onSelectUnit={handleSelectUnit}
        />

        {/* Left Drawer (Unit Details & 3D Customizer) */}
        <UnitDetailsDrawer
          unit={selectedUnit}
          isAdminMode={isAdminMode}
          customBranding={customBranding}
          onClose={() => {
            setSelectedId(null);
            setCameraMode('orbit');
          }}
          onBrandingChange={setCustomBranding}
          onCameraModeChange={setCameraMode}
          onUpdateUnitStatus={handleUpdateUnitStatus}
          onUpdateUnitPrice={handleUpdateUnitPrice}
          onOpenInquiry={() => setShowInquiryModal(true)}
        />

        {/* Bottom Floating Camera & Lighting Controls */}
        <BottomToolbar
          cameraMode={cameraMode}
          lighting={lighting}
          showUnitLabels={showUnitLabels}
          showFootfallArrows={showFootfallArrows}
          isArchVizMode={isArchVizMode}
          hasSelectedUnit={Boolean(selectedUnit)}
          onCameraModeChange={setCameraMode}
          onLightingChange={setLighting}
          onToggleLabels={() => setShowUnitLabels((v) => !v)}
          onToggleArrows={() => setShowFootfallArrows((v) => !v)}
          onToggleArchViz={() => setIsArchVizMode((v) => !v)}
        />
      </main>

      {/* Modals */}
      {showLocationModal && <LocationModal onClose={() => setShowLocationModal(false)} />}

      {showGlbModal && (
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

      {showLeadsModal && (
        <LeadsAdminModal
          leads={leads}
          shops={shops}
          onResetData={handleResetData}
          onClose={() => setShowLeadsModal(false)}
        />
      )}
    </div>
  );
}
