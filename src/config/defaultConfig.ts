import { AppConfig, CrmConfig } from '../types';

export const DEFAULT_APP_CONFIG: AppConfig = {
  version: '2.0.0',
  projectNameAr: 'سولاريا كوميرشال هب',
  projectNameEn: 'SOLARIA COMMERCIAL HUB',
  logoUrl: '',
  colors: {
    primary: '#0ea5e9',
    secondary: '#6366f1',
    accent: '#f59e0b',
    background: '#020617',
    surface: '#0f172a',
    text: '#f8fafc',
    statusAvailable: '#10b981',
    statusReserved: '#f59e0b',
    statusSold: '#f43f5e',
  },
  fonts: {
    arabic: 'Cairo',
    english: 'Inter',
  },
  hero: {
    enabled: false,
    titleAr: 'اكتشف وحدتك التجارية في سولاريا هب',
    titleEn: 'Discover Your Commercial Unit at Solaria Hub',
    subtitleAr: 'جولة ثلاثية الأبعاد تفاعلية، مقارنة وحدات ذكية، وحساب أقساط فوري',
    subtitleEn: 'Interactive 3D showcase, smart unit matching, and instant payment plans',
    imageUrl: '/images/location-aerial-1.jpg',
  },
  location: {
    addressAr: 'المحور المركزي الرئيسي — قلب المنطقة التجارية',
    addressEn: 'Central Boulevard Axis — Commercial District',
    mapImage1: '/images/location-aerial-1.jpg',
    mapImage2: '/images/location-aerial-2.jpg',
    landmarks: [
      { id: 'lm-1', nameAr: 'المحور المركزي', nameEn: 'Central Axis', distance: '1 دقيقة', category: 'طرق' },
      { id: 'lm-2', nameAr: 'موقف السيارات الرئيسي', nameEn: 'Main Underground Parking', distance: 'مباشر', category: 'خدمات' },
      { id: 'lm-3', nameAr: 'الحي السكني الأول', nameEn: 'Residential Zone A', distance: '3 دقائق', category: 'كثافة سكانية' },
      { id: 'lm-4', nameAr: 'المجمع الطبي والتعليمي', nameEn: 'Medical & Edu Hub', distance: '5 دقائق', category: 'معالم' },
    ],
  },
  floors: [
    { id: 'GF', nameAr: 'الدور الأرضي', nameEn: 'Ground Floor' },
    { id: 'FF', nameAr: 'الدور الأول', nameEn: 'First Floor' },
  ],
  categories: [
    { id: 'shop', nameAr: 'محل تجاري', nameEn: 'Retail Shop' },
    { id: 'restaurant', nameAr: 'مطعم / كافيه', nameEn: 'F&B / Restaurant' },
    { id: 'clinic', nameAr: 'عيادة / صيدلية', nameEn: 'Medical / Pharmacy' },
    { id: 'office', nameAr: 'مقر إداري', nameEn: 'Office / Bank' },
  ],
  contact: {
    phone: '+201000000000',
    whatsapp: '201000000000',
    email: 'sales@solariahub.example',
    salesOfficeHours: 'يومياً 10 ص - 10 م',
  },
  currency: {
    code: 'EGP',
    symbolAr: 'ج.م',
    symbolEn: 'EGP',
  },
  defaultLanguage: 'ar',
  rtl: true,
  sessionTimeoutMinutes: 240,
  visibility: {
    showPublicPricesToVisitors: true,
    showInternalPriceToVisitors: false,
    showInternalNotesToVisitors: false,
    showHiddenUnitsToVisitors: false,
  },
  firebase: {
    enabled: false,
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
    collectionName: 'solaria_units',
  },
};

export const DEFAULT_CRM_CONFIG: CrmConfig = {
  enabled: false,
  preset: 'crm8x',
  baseUrl: '',
  apiKey: '',
  authHeader: 'Authorization',
  endpoints: {
    testPath: '/api/v1/health',
    pushLeadPath: '/api/v1/leads',
    pullInventoryPath: '/api/v1/units',
    syncStatusPath: '/api/v1/units/status',
  },
  headersJson: '{\n  "Content-Type": "application/json"\n}',
  directions: {
    pushLeadsOut: true,
    pullInventoryIn: true,
    syncUnitStatus: true,
  },
  fieldMapping: {
    unitCode: 'unit_code',
    status: 'availability_status',
    pricePerSqm: 'price_per_sqm',
    leadName: 'full_name',
    leadPhone: 'mobile',
    leadEmail: 'email',
    leadUnitCode: 'interested_unit_code',
    leadNotes: 'notes',
  },
  autoSync: false,
  intervalMinutes: 15,
};

export function applyConfigToDocument(config: AppConfig) {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', config.colors.primary);
  root.style.setProperty('--color-secondary', config.colors.secondary);
  root.style.setProperty('--color-accent', config.colors.accent);
  root.style.setProperty('--color-bg', config.colors.background);
  root.style.setProperty('--color-surface', config.colors.surface);
  root.style.setProperty('--color-text', config.colors.text);
  root.style.setProperty('--color-status-available', config.colors.statusAvailable);
  root.style.setProperty('--color-status-reserved', config.colors.statusReserved);
  root.style.setProperty('--color-status-sold', config.colors.statusSold);
  root.style.setProperty(
    '--font-app',
    `'${config.fonts.arabic}', '${config.fonts.english}', system-ui, sans-serif`
  );

  root.dir = config.rtl ? 'rtl' : 'ltr';
  root.lang = config.defaultLanguage;
  document.title = `${config.projectNameEn} | Interactive 3D Sales Hub`;
}

export function validateConfigObject(input: unknown): {
  valid: boolean;
  errors: string[];
  warnings: string[];
  normalized?: AppConfig;
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['الملف يجب أن يكون JSON Object صالح.'], warnings };
  }

  const obj = input as Record<string, unknown>;

  if (!obj.projectNameAr || typeof obj.projectNameAr !== 'string') {
    errors.push('الحقل projectNameAr مطلوب ويجب أن يكون نصاً.');
  }
  if (!obj.projectNameEn || typeof obj.projectNameEn !== 'string') {
    errors.push('الحقل projectNameEn مطلوب ويجب أن يكون نصاً.');
  }

  const hexRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  const colors = (obj.colors ?? {}) as Record<string, unknown>;
  const requiredColors = [
    'primary',
    'secondary',
    'accent',
    'background',
    'surface',
    'text',
    'statusAvailable',
    'statusReserved',
    'statusSold',
  ];
  for (const key of requiredColors) {
    const val = colors[key];
    if (val !== undefined && (typeof val !== 'string' || !hexRegex.test(val))) {
      errors.push(`اللون colors.${key} يجب أن يكون Hex مثل #0ea5e9.`);
    }
  }

  if (obj.floors !== undefined && !Array.isArray(obj.floors)) {
    errors.push('الحقل floors يجب أن يكون مصفوفة (Array).');
  }
  if (obj.categories !== undefined && !Array.isArray(obj.categories)) {
    errors.push('الحقل categories يجب أن يكون مصفوفة (Array).');
  }

  if (!obj.contact) {
    warnings.push('حقل contact غير موجود — سيتم استخدام بيانات التواصل الافتراضية.');
  }
  if ('adminPasscode' in obj) {
    warnings.push('تم تجاهل adminPasscode النصي لأغراض الأمان — إدارة كلمات المرور تتم من تبويب الصلاحيات.');
  }

  if (errors.length > 0) {
    return { valid: false, errors, warnings };
  }

  const sanitizedObj = { ...(obj as Record<string, unknown>) };
  delete sanitizedObj.adminPasscode;

  const normalized: AppConfig = {
    ...DEFAULT_APP_CONFIG,
    ...(sanitizedObj as Partial<AppConfig>),
    visibility: {
      ...DEFAULT_APP_CONFIG.visibility,
      ...((obj.visibility as Partial<AppConfig['visibility']>) ?? {}),
    },
    colors: {
      ...DEFAULT_APP_CONFIG.colors,
      ...((obj.colors as Partial<AppConfig['colors']>) ?? {}),
    },
    fonts: {
      ...DEFAULT_APP_CONFIG.fonts,
      ...((obj.fonts as Partial<AppConfig['fonts']>) ?? {}),
    },
    hero: {
      ...DEFAULT_APP_CONFIG.hero,
      ...((obj.hero as Partial<AppConfig['hero']>) ?? {}),
    },
    location: {
      ...DEFAULT_APP_CONFIG.location,
      ...((obj.location as Partial<AppConfig['location']>) ?? {}),
    },
    contact: {
      ...DEFAULT_APP_CONFIG.contact,
      ...((obj.contact as Partial<AppConfig['contact']>) ?? {}),
    },
    currency: {
      ...DEFAULT_APP_CONFIG.currency,
      ...((obj.currency as Partial<AppConfig['currency']>) ?? {}),
    },
    firebase: {
      ...DEFAULT_APP_CONFIG.firebase!,
      ...((obj.firebase as Partial<NonNullable<AppConfig['firebase']>>) ?? {}),
    },
  };

  return { valid: true, errors, warnings, normalized };
}
