import * as XLSX from 'xlsx';
import { ShopUnit, UnitStatus } from '../types';
import { autoLayoutImportedUnits } from '../data/shopsData';

export type TargetField =
  | 'code'
  | 'floor'
  | 'category'
  | 'grossArea'
  | 'outdoorArea'
  | 'pricePerSqm'
  | 'outdoorPricePerSqm'
  | 'status'
  | 'zone'
  | 'frontage'
  | 'view'
  | 'ceilingHeight'
  | 'internalPricePerSqm'
  | 'internalNotes';

export type ColumnMapping = Record<TargetField, string>;

export const TARGET_FIELD_LABELS: Record<TargetField, { labelAr: string; required?: boolean }> = {
  code: { labelAr: 'كود / رقم الوحدة', required: true },
  floor: { labelAr: 'الدور (Floor)' },
  category: { labelAr: 'التصنيف / النشاط' },
  grossArea: { labelAr: 'المساحة الداخلية (م²)', required: true },
  outdoorArea: { labelAr: 'مساحة التراس (م²)' },
  pricePerSqm: { labelAr: 'سعر المتر الداخلي' },
  outdoorPricePerSqm: { labelAr: 'سعر المتر للتراس' },
  status: { labelAr: 'الحالة (متاح/محجوز/مباع)' },
  zone: { labelAr: 'المنطقة / الجناح' },
  frontage: { labelAr: 'الواجهة' },
  view: { labelAr: 'الإطلالة (View)' },
  ceilingHeight: { labelAr: 'ارتفاع السقف' },
  internalPricePerSqm: { labelAr: 'السعر الداخلي / التكلفة' },
  internalNotes: { labelAr: 'ملاحظات داخلية' },
};

const FIELD_ALIASES: Record<TargetField, string[]> = {
  code: ['code', 'unit_code', 'unitcode', 'shopid', 'unit', 'id', 'name', 'كود', 'رقم الوحدة', 'الكود', 'رقم المحل'],
  floor: ['floor', 'level', 'الدور', 'الطابق'],
  category: ['category', 'type', 'activity', 'النشاط', 'التصنيف', 'النوع'],
  grossArea: ['grossarea', 'gross', 'area', 'sqm', 'المساحة', 'المساحة الداخلية', 'مساحة'],
  outdoorArea: ['outdoorarea', 'outdoor', 'terrace', 'التراس', 'مساحة التراس', 'خارجي'],
  pricePerSqm: ['pricepersqm', 'price_sqm', 'price', 'unitprice', 'سعر المتر', 'السعر'],
  outdoorPricePerSqm: ['outdoorpricepersqm', 'outdoor_price', 'سعر التراس'],
  status: ['status', 'state', 'availability', 'الحالة', 'حالة الوحدة'],
  zone: ['zone', 'wing', 'section', 'المنطقة', 'الجناح'],
  frontage: ['frontage', 'facade', 'الواجهة', 'عرض الواجهة'],
  view: ['view', 'outlook', 'الفيو', 'الإطلالة', 'الاطلالة'],
  ceilingHeight: ['ceilingheight', 'height', 'الارتفاع', 'ارتفاع السقف'],
  internalPricePerSqm: ['internalprice', 'internalpricepersqm', 'cost', 'minprice', 'السعر الداخلي', 'التكلفة'],
  internalNotes: ['internalnotes', 'privatenotes', 'ملاحظات داخلية'],
};

export interface ParsedSheetResult {
  headers: string[];
  rows: Record<string, unknown>[];
}

export async function parseImportFile(file: File): Promise<ParsedSheetResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'json') {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.units) ? parsed.units : [];
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error('ملف JSON لا يحتوي على مصفوفة وحدات صالحة.');
    }
    const headers = Array.from(
      arr.reduce<Set<string>>((set, row) => {
        if (row && typeof row === 'object') {
          Object.keys(row).forEach((k) => set.add(k));
        }
        return set;
      }, new Set())
    );
    return { headers, rows: arr as Record<string, unknown>[] };
  }

  const buf = await file.arrayBuffer();
  const workbook = XLSX.read(buf, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error('الملف لا يحتوي على أي صفحات (Sheets).');
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  if (rows.length === 0) throw new Error('الجدول فارغ ولا يحتوي على بيانات.');
  const headers = Object.keys(rows[0]);
  return { headers, rows };
}

export function autoDetectMapping(headers: string[]): ColumnMapping {
  const mapping = {} as ColumnMapping;
  const normalizedHeaders = headers.map((h) => ({
    raw: h,
    norm: h.trim().toLowerCase().replace(/[\s_-]+/g, ''),
  }));

  (Object.keys(FIELD_ALIASES) as TargetField[]).forEach((field) => {
    const aliases = FIELD_ALIASES[field].map((a) => a.toLowerCase().replace(/[\s_-]+/g, ''));
    const exact = normalizedHeaders.find((h) => aliases.includes(h.norm));
    if (exact) {
      mapping[field] = exact.raw;
      return;
    }
    const partial = normalizedHeaders.find((h) => aliases.some((a) => h.norm.includes(a)));
    mapping[field] = partial ? partial.raw : '';
  });

  return mapping;
}

function normalizeStatus(raw: unknown): { value: UnitStatus; valid: boolean } {
  const str = String(raw ?? '').trim().toLowerCase();
  if (!str) return { value: 'available', valid: true };
  if (['available', 'open', 'free', 'متاح', 'متاح للبيع'].includes(str)) {
    return { value: 'available', valid: true };
  }
  if (['reserved', 'hold', 'pending', 'محجوز', 'محجوز مبدئياً'].includes(str)) {
    return { value: 'reserved', valid: true };
  }
  if (['sold', 'closed', 'unavailable', 'مباع', 'تم البيع'].includes(str)) {
    return { value: 'sold', valid: true };
  }
  return { value: 'available', valid: false };
}

function normalizeCategory(raw: unknown): string {
  const str = String(raw ?? '').trim().toLowerCase();
  if (!str) return 'shop';
  if (str.includes('rest') || str.includes('cafe') || str.includes('f&b') || str.includes('مطعم') || str.includes('كافيه')) {
    return 'restaurant';
  }
  if (str.includes('clinic') || str.includes('med') || str.includes('عياد') || str.includes('صيدل')) {
    return 'clinic';
  }
  if (str.includes('office') || str.includes('ادار') || str.includes('إدار')) {
    return 'office';
  }
  return 'shop';
}

export interface ValidatedImportResult {
  units: Omit<ShopUnit, 'position' | 'size' | 'rotationY' | 'facingDirection'>[];
  errors: string[];
  warnings: string[];
}

export function validateAndTransformRows(
  rows: Record<string, unknown>[],
  mapping: ColumnMapping
): ValidatedImportResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenCodes = new Set<string>();
  const units: Omit<ShopUnit, 'position' | 'size' | 'rotationY' | 'facingDirection'>[] = [];

  if (!mapping.code) {
    errors.push('يجب اختيار عمود "كود / رقم الوحدة" قبل الاستيراد.');
  }
  if (!mapping.grossArea) {
    errors.push('يجب اختيار عمود "المساحة الداخلية" قبل الاستيراد.');
  }
  if (errors.length > 0) return { units, errors, warnings };

  rows.forEach((row, idx) => {
    const rowNum = idx + 2; // Excel row accounting for header
    const rawCode = String(row[mapping.code] ?? '').trim();
    if (!rawCode) {
      errors.push(`صف ${rowNum}: كود الوحدة فارغ.`);
      return;
    }

    const code = /^\d+$/.test(rawCode) ? `GF-${rawCode.padStart(2, '0')}` : rawCode;
    const upper = code.toUpperCase();
    if (seenCodes.has(upper)) {
      errors.push(`صف ${rowNum}: كود الوحدة "${code}" مكرر داخل الملف.`);
      return;
    }
    seenCodes.add(upper);

    const grossArea = Number(row[mapping.grossArea]);
    if (!Number.isFinite(grossArea) || grossArea <= 0) {
      errors.push(`صف ${rowNum} (${code}): المساحة الداخلية يجب أن تكون رقماً أكبر من صفر.`);
      return;
    }

    const outdoorArea = mapping.outdoorArea ? Math.max(0, Number(row[mapping.outdoorArea]) || 0) : 0;
    const pricePerSqm = mapping.pricePerSqm
      ? Number(row[mapping.pricePerSqm]) || 130000
      : 130000;
    const outdoorPricePerSqm = mapping.outdoorPricePerSqm
      ? Number(row[mapping.outdoorPricePerSqm]) || 45000
      : 45000;

    if (pricePerSqm <= 0) {
      warnings.push(`صف ${rowNum} (${code}): سعر المتر غير محدد بشكل صحيح — تم تعيين قيمة افتراضية.`);
    }

    const statusCheck = mapping.status
      ? normalizeStatus(row[mapping.status])
      : { value: 'available' as UnitStatus, valid: true };
    if (!statusCheck.valid) {
      warnings.push(`صف ${rowNum} (${code}): حالة "${String(row[mapping.status])}" غير معروفة — تم تعيينها "متاح".`);
    }

    const floor = mapping.floor ? String(row[mapping.floor] || 'GF').trim() : 'GF';
    const category = mapping.category ? normalizeCategory(row[mapping.category]) : 'shop';
    const zone = mapping.zone ? String(row[mapping.zone] || 'المول التجاري').trim() : 'المول التجاري';
    const ceilingHeight = mapping.ceilingHeight ? Number(row[mapping.ceilingHeight]) || 5.2 : 5.2;
    const frontage = mapping.frontage
      ? String(row[mapping.frontage] || 'واجهة زجاجية').trim()
      : 'واجهة زجاجية';
    const view = mapping.view ? String(row[mapping.view] || 'إطلالة على البلازا').trim() : 'إطلالة على البلازا';
    const internalPricePerSqm = mapping.internalPricePerSqm
      ? Number(row[mapping.internalPricePerSqm]) || undefined
      : undefined;
    const internalNotes = mapping.internalNotes
      ? String(row[mapping.internalNotes] || '').trim()
      : '';

    const numericIdMatch = code.match(/(\d+)/);
    const id = numericIdMatch ? Number(numericIdMatch[1]) + (floor === 'FF' ? 1000 : 0) : idx + 1;

    units.push({
      id,
      code,
      floor,
      category,
      grossArea,
      outdoorArea,
      zone,
      status: statusCheck.value,
      pricePerSqm: pricePerSqm > 0 ? pricePerSqm : 130000,
      outdoorPricePerSqm,
      ceilingHeight,
      frontage,
      view,
      internalPricePerSqm,
      internalNotes,
      isHiddenFromVisitors: false,
      hasOutdoorDeck: outdoorArea > 0,
    });
  });

  return { units, errors, warnings };
}

export function applyImportToInventory(
  existing: ShopUnit[],
  imported: Omit<ShopUnit, 'position' | 'size' | 'rotationY' | 'facingDirection'>[],
  mode: 'replace' | 'merge'
): ShopUnit[] {
  if (mode === 'replace') {
    return autoLayoutImportedUnits(imported);
  }

  const existingByCode = new Map(existing.map((u) => [u.code.toUpperCase(), u]));
  const updatedMap = new Map(existing.map((u) => [u.code.toUpperCase(), u]));
  const brandNew: Omit<ShopUnit, 'position' | 'size' | 'rotationY' | 'facingDirection'>[] = [];

  for (const item of imported) {
    const key = item.code.toUpperCase();
    const cur = existingByCode.get(key);
    if (cur) {
      updatedMap.set(key, {
        ...cur,
        ...item,
        id: cur.id,
        position: cur.position,
        size: cur.size,
        rotationY: cur.rotationY,
        facingDirection: cur.facingDirection,
      });
    } else {
      brandNew.push(item);
    }
  }

  const merged = Array.from(updatedMap.values());
  if (brandNew.length === 0) return merged.sort((a, b) => a.id - b.id);

  const laidOutNew = autoLayoutImportedUnits(brandNew).map((u, idx) => ({
    ...u,
    id: Math.max(0, ...merged.map((m) => m.id)) + idx + 1,
    position: [u.position[0], u.position[1], u.position[2] + (idx % 2 === 0 ? -48 : 48)] as [number, number, number],
  }));

  return [...merged, ...laidOutNew].sort((a, b) => a.id - b.id);
}

export function exportUnitsToCsv(shops: ShopUnit[]) {
  const headers = [
    'code,floor,category,grossArea,outdoorArea,pricePerSqm,outdoorPricePerSqm,status,zone,frontage,view,ceilingHeight',
  ];
  const rows = shops.map((s) =>
    [
      s.code,
      s.floor,
      s.category,
      s.grossArea,
      s.outdoorArea,
      s.pricePerSqm,
      s.outdoorPricePerSqm,
      s.status,
      `"${s.zone.replace(/"/g, '""')}"`,
      `"${s.frontage.replace(/"/g, '""')}"`,
      `"${s.view.replace(/"/g, '""')}"`,
      s.ceilingHeight,
    ].join(',')
  );
  const blob = new Blob(['\uFEFF' + [...headers, ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  triggerDownload(blob, 'solaria_units_export.csv');
}

export function exportUnitsToJson(shops: ShopUnit[]) {
  const blob = new Blob([JSON.stringify(shops, null, 2)], { type: 'application/json' });
  triggerDownload(blob, 'solaria_units_export.json');
}

export function exportUnitsToXlsx(shops: ShopUnit[]) {
  const rows = shops.map((s) => ({
    code: s.code,
    floor: s.floor,
    category: s.category,
    grossArea: s.grossArea,
    outdoorArea: s.outdoorArea,
    pricePerSqm: s.pricePerSqm,
    outdoorPricePerSqm: s.outdoorPricePerSqm,
    status: s.status,
    zone: s.zone,
    frontage: s.frontage,
    view: s.view,
    ceilingHeight: s.ceilingHeight,
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Units');
  XLSX.writeFile(wb, 'solaria_units_export.xlsx');
}

export function downloadSampleTemplateXlsx() {
  const sample = [
    {
      code: 'GF-01',
      floor: 'GF',
      category: 'shop',
      grossArea: 65,
      outdoorArea: 0,
      pricePerSqm: 135000,
      outdoorPricePerSqm: 45000,
      status: 'available',
      zone: 'الممشى الشمالي',
      frontage: 'واجهة زجاجية 7.2 م',
      view: 'إطلالة على الممشى الشمالي',
    },
    {
      code: 'GF-04',
      floor: 'GF',
      category: 'restaurant',
      grossArea: 76,
      outdoorArea: 18,
      pricePerSqm: 155000,
      outdoorPricePerSqm: 50000,
      status: 'reserved',
      zone: 'الممشى الشمالي',
      frontage: 'واجهة زجاجية 8.4 م',
      view: 'إطلالة على البلازا الوسطى',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sample);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template');
  XLSX.writeFile(wb, 'solaria_import_template.xlsx');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
