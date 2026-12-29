export type UserRole = 'developer' | 'sales' | 'visitor';

export type AuthRole = 'developer' | 'sales';

export type Permission =
  | 'VIEW_ADMIN_HUB'
  | 'EDIT_UNITS'
  | 'IMPORT_EXPORT_DB'
  | 'VIEW_LEADS'
  | 'VIEW_ANALYTICS'
  | 'VIEW_INTERNAL_FIELDS'
  | 'EDIT_CONFIG_THEME'
  | 'MANAGE_CRM'
  | 'MANAGE_USERS_RBAC'
  | 'VIEW_AUDIT_LOGS'
  | 'MANAGE_BACKUPS';

export interface AuthAccount {
  id: string;
  username: string;
  displayName: string;
  role: AuthRole;
  salt: string;
  passwordHash: string;
  active: boolean;
  createdAt: string;
}

export interface AuthSession {
  accountId: string;
  username: string;
  displayName: string;
  role: AuthRole;
  loginAt: string;
  expiresAt: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorUsername: string;
  actorRole: UserRole;
  action: string;
  target?: string;
  details?: string;
}

export interface InventorySnapshot {
  id: string;
  createdAt: string;
  createdBy: string;
  reason: string;
  unitsCount: number;
  shops: ShopUnit[];
}

export type UnitCategory = string; // e.g., 'shop' | 'restaurant' | 'clinic' | 'office'

export type UnitStatus = 'available' | 'reserved' | 'sold';

export type CameraMode =
  | 'orbit'
  | 'top'
  | 'street'
  | 'inside'
  | 'frontage'
  | 'spin360'
  | 'walkthrough';

export type LightingPreset = 'day' | 'golden' | 'night';

export type StorefrontTheme = 'modern' | 'cafe' | 'luxury' | 'medical';

export interface ShopUnit {
  id: number;
  code: string;
  floor: string;
  category: UnitCategory;
  grossArea: number;
  outdoorArea: number;
  zone: string;
  status: UnitStatus;
  pricePerSqm: number;
  outdoorPricePerSqm: number;
  ceilingHeight: number;
  frontage: string;
  view: string;
  // Sensitive / Internal fields (hidden from visitors by default)
  internalPricePerSqm?: number;
  internalNotes?: string;
  isHiddenFromVisitors?: boolean;
  // 3D layout coordinates (meters)
  position: [number, number, number];
  size: [number, number, number]; // width (x), height (y), depth (z)
  rotationY: number;
  hasOutdoorDeck: boolean;
  facingDirection: 'north' | 'south' | 'east' | 'west';
}

export interface CustomBrandingState {
  brandName: string;
  theme: StorefrontTheme;
  signColor: string;
  showOutdoorSeating: boolean;
  showInteriorFitout: boolean;
}

export interface LeadInquiry {
  id: string;
  shopId: number;
  shopCode: string;
  clientName: string;
  phone: string;
  email: string;
  activityType: string;
  notes: string;
  createdAt: string;
  syncedToCrm?: boolean;
}

export interface LandmarkPOI {
  id: string;
  nameAr: string;
  nameEn: string;
  distance: string;
  category: string;
}

export interface FloorDefinition {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface CategoryDefinition {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface AppConfig {
  version: string;
  projectNameAr: string;
  projectNameEn: string;
  logoUrl: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    statusAvailable: string;
    statusReserved: string;
    statusSold: string;
  };
  fonts: {
    arabic: string;
    english: string;
  };
  hero: {
    enabled: boolean;
    titleAr: string;
    titleEn: string;
    subtitleAr: string;
    subtitleEn: string;
    imageUrl: string;
  };
  location: {
    addressAr: string;
    addressEn: string;
    mapImage1: string;
    mapImage2: string;
    landmarks: LandmarkPOI[];
  };
  floors: FloorDefinition[];
  categories: CategoryDefinition[];
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    salesOfficeHours: string;
  };
  currency: {
    code: string;
    symbolAr: string;
    symbolEn: string;
  };
  defaultLanguage: 'ar' | 'en';
  rtl: boolean;
  sessionTimeoutMinutes: number;
  visibility: {
    showPublicPricesToVisitors: boolean;
    showInternalPriceToVisitors: boolean;
    showInternalNotesToVisitors: boolean;
    showHiddenUnitsToVisitors: boolean;
  };
  firebase?: {
    enabled: boolean;
    apiKey: string;
    authDomain: string;
    projectId: string;
    appId: string;
    collectionName: string;
  };
}

export type CrmPreset = 'crm8x' | 'generic' | 'webhook';

export interface CrmConfig {
  enabled: boolean;
  preset: CrmPreset;
  baseUrl: string;
  apiKey: string;
  authHeader: string;
  endpoints: {
    testPath: string;
    pushLeadPath: string;
    pullInventoryPath: string;
    syncStatusPath: string;
  };
  headersJson: string;
  directions: {
    pushLeadsOut: boolean;
    pullInventoryIn: boolean;
    syncUnitStatus: boolean;
  };
  fieldMapping: {
    unitCode: string;
    status: string;
    pricePerSqm: string;
    leadName: string;
    leadPhone: string;
    leadEmail: string;
    leadUnitCode: string;
    leadNotes: string;
  };
  autoSync: boolean;
  intervalMinutes: number;
}

export interface CrmSyncLogEntry {
  id: string;
  timestamp: string;
  direction: 'IN' | 'OUT' | 'TEST';
  status: 'SUCCESS' | 'ERROR';
  message: string;
  details?: string;
}

export interface AnalyticsState {
  totalViews: number;
  unitViews: Record<string, number>;
  filterDemand: Record<string, number>;
  smartMatchSearches: number;
  compareActions: number;
  favoriteActions: number;
  shareActions: number;
  lastUpdated: string;
}

export interface MeasurePoint {
  x: number;
  y: number;
  z: number;
}
