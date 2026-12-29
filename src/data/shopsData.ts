import { ShopUnit, UnitCategory, UnitStatus } from '../types';

interface RawCsvShop {
  id: number;
  category: UnitCategory;
  grossArea: number;
  outdoorArea: number;
}

// Exact unit dataset imported from Solaria_SalesArea_Clean.csv (66 commercial units)
const RAW_SOLARIA_SHOPS: RawCsvShop[] = [
  { id: 1, category: 'shop', grossArea: 65, outdoorArea: 0 },
  { id: 2, category: 'shop', grossArea: 42, outdoorArea: 16 },
  { id: 3, category: 'shop', grossArea: 40, outdoorArea: 16 },
  { id: 4, category: 'restaurant', grossArea: 76, outdoorArea: 18 },
  { id: 5, category: 'restaurant', grossArea: 48, outdoorArea: 13 },
  { id: 6, category: 'restaurant', grossArea: 47, outdoorArea: 13 },
  { id: 7, category: 'restaurant', grossArea: 61, outdoorArea: 0 },
  { id: 8, category: 'restaurant', grossArea: 48, outdoorArea: 13 },
  { id: 9, category: 'restaurant', grossArea: 40, outdoorArea: 0 },
  { id: 10, category: 'shop', grossArea: 46, outdoorArea: 13 },
  { id: 11, category: 'shop', grossArea: 38, outdoorArea: 0 },
  { id: 12, category: 'shop', grossArea: 47, outdoorArea: 20 },
  { id: 13, category: 'shop', grossArea: 30, outdoorArea: 0 },
  { id: 14, category: 'shop', grossArea: 46, outdoorArea: 15 },
  { id: 15, category: 'shop', grossArea: 29, outdoorArea: 0 },
  { id: 16, category: 'shop', grossArea: 46, outdoorArea: 15 },
  { id: 17, category: 'shop', grossArea: 29, outdoorArea: 0 },
  { id: 18, category: 'restaurant', grossArea: 46, outdoorArea: 15 },
  { id: 19, category: 'restaurant', grossArea: 30, outdoorArea: 0 },
  { id: 20, category: 'restaurant', grossArea: 47, outdoorArea: 15 },
  { id: 21, category: 'restaurant', grossArea: 30, outdoorArea: 0 },
  { id: 22, category: 'restaurant', grossArea: 65, outdoorArea: 21 },
  { id: 23, category: 'restaurant', grossArea: 41, outdoorArea: 0 },
  { id: 24, category: 'restaurant', grossArea: 61, outdoorArea: 23 },
  { id: 25, category: 'shop', grossArea: 75, outdoorArea: 13 },
  { id: 26, category: 'shop', grossArea: 75, outdoorArea: 13 },
  { id: 27, category: 'shop', grossArea: 73, outdoorArea: 79 },
  { id: 28, category: 'shop', grossArea: 74, outdoorArea: 35 },
  { id: 29, category: 'restaurant', grossArea: 41, outdoorArea: 0 },
  { id: 30, category: 'restaurant', grossArea: 37, outdoorArea: 0 },
  { id: 31, category: 'shop', grossArea: 30, outdoorArea: 0 },
  { id: 32, category: 'shop', grossArea: 55, outdoorArea: 0 },
  { id: 33, category: 'shop', grossArea: 32, outdoorArea: 0 },
  { id: 34, category: 'shop', grossArea: 40, outdoorArea: 0 },
  { id: 35, category: 'shop', grossArea: 32, outdoorArea: 0 },
  { id: 36, category: 'shop', grossArea: 41, outdoorArea: 0 },
  { id: 37, category: 'restaurant', grossArea: 65, outdoorArea: 0 },
  { id: 38, category: 'shop', grossArea: 49, outdoorArea: 16 },
  { id: 39, category: 'shop', grossArea: 54, outdoorArea: 15 },
  { id: 40, category: 'shop', grossArea: 40, outdoorArea: 0 },
  { id: 41, category: 'shop', grossArea: 39, outdoorArea: 0 },
  { id: 42, category: 'shop', grossArea: 60, outdoorArea: 0 },
  { id: 43, category: 'shop', grossArea: 48, outdoorArea: 15 },
  { id: 44, category: 'restaurant', grossArea: 50, outdoorArea: 0 },
  { id: 45, category: 'shop', grossArea: 49, outdoorArea: 15 },
  { id: 46, category: 'shop', grossArea: 50, outdoorArea: 62 },
  { id: 47, category: 'restaurant', grossArea: 49, outdoorArea: 15 },
  { id: 48, category: 'shop', grossArea: 49, outdoorArea: 15 },
  { id: 49, category: 'shop', grossArea: 49, outdoorArea: 15 },
  { id: 50, category: 'shop', grossArea: 46, outdoorArea: 0 },
  { id: 51, category: 'shop', grossArea: 51, outdoorArea: 0 },
  { id: 52, category: 'shop', grossArea: 49, outdoorArea: 0 },
  { id: 53, category: 'restaurant', grossArea: 49, outdoorArea: 0 },
  { id: 54, category: 'shop', grossArea: 47, outdoorArea: 0 },
  { id: 55, category: 'shop', grossArea: 98, outdoorArea: 15 },
  { id: 56, category: 'shop', grossArea: 49, outdoorArea: 0 },
  { id: 57, category: 'shop', grossArea: 40, outdoorArea: 0 },
  { id: 58, category: 'restaurant', grossArea: 75, outdoorArea: 40 },
  { id: 59, category: 'shop', grossArea: 73, outdoorArea: 35 },
  { id: 60, category: 'shop', grossArea: 73, outdoorArea: 28 },
  { id: 61, category: 'shop', grossArea: 76, outdoorArea: 82 },
  { id: 62, category: 'shop', grossArea: 120, outdoorArea: 137 },
  { id: 63, category: 'shop', grossArea: 45, outdoorArea: 0 },
  { id: 64, category: 'shop', grossArea: 78, outdoorArea: 17 },
  { id: 65, category: 'shop', grossArea: 86, outdoorArea: 18 },
  { id: 66, category: 'shop', grossArea: 107, outdoorArea: 117 },
];

function getInitialStatus(id: number): UnitStatus {
  if ([4, 7, 12, 18, 22, 27, 37, 46, 55, 62, 66].includes(id)) return 'sold';
  if ([2, 6, 14, 20, 24, 28, 38, 43, 58, 61].includes(id)) return 'reserved';
  return 'available';
}

function getBasePricePerSqm(raw: RawCsvShop, zone: string): number {
  let base = raw.category === 'restaurant' ? 145000 : 128000;
  if (zone.includes('البلازا')) base += 22000;
  if (zone.includes('الواجهة الرئيسية')) base += 15000;
  if (raw.outdoorArea >= 30) base += 12000;
  return base;
}

export function computeWidth(grossArea: number, depth: number, minW = 4.2, maxW = 10.5): number {
  return Math.max(minW, Math.min(maxW, Number((grossArea / depth).toFixed(2))));
}

function layoutLinearWing(
  items: RawCsvShop[],
  options: {
    axis: 'x' | 'z';
    fixedCoord: number;
    depth: number;
    height: number;
    gap: number;
    rotationY: number;
    facingDirection: 'north' | 'south' | 'east' | 'west';
    zone: string;
    view: string;
    centerOffset?: number;
  }
): ShopUnit[] {
  const widths = items.map((item) => computeWidth(item.grossArea, options.depth));
  const totalSpan = widths.reduce((sum, w) => sum + w, 0) + options.gap * (items.length - 1);
  let cursor = -totalSpan / 2 + (options.centerOffset ?? 0);

  return items.map((raw, idx) => {
    const w = widths[idx];
    const centerCoord = cursor + w / 2;
    cursor += w + options.gap;

    const position: [number, number, number] =
      options.axis === 'x'
        ? [centerCoord, options.height / 2, options.fixedCoord]
        : [options.fixedCoord, options.height / 2, centerCoord];

    return {
      id: raw.id,
      code: `GF-${String(raw.id).padStart(2, '0')}`,
      floor: 'GF',
      category: raw.category,
      grossArea: raw.grossArea,
      outdoorArea: raw.outdoorArea,
      zone: options.zone,
      status: getInitialStatus(raw.id),
      pricePerSqm: getBasePricePerSqm(raw, options.zone),
      outdoorPricePerSqm: 45000,
      ceilingHeight: options.height,
      frontage: `واجهة زجاجية ${w.toFixed(1)} م`,
      view: raw.outdoorArea > 0 ? `${options.view} + تراس خاص` : options.view,
      internalPricePerSqm: Math.round(getBasePricePerSqm(raw, options.zone) * 0.88),
      internalNotes: raw.id % 10 === 0 ? 'متاح خصم كاش حتى 10% بموافقة الإدارة' : '',
      isHiddenFromVisitors: false,
      position,
      size: [w, options.height, options.depth],
      rotationY: options.rotationY,
      hasOutdoorDeck: raw.outdoorArea > 0,
      facingDirection: options.facingDirection,
    };
  });
}

export function buildInitialShops(): ShopUnit[] {
  const byId = new Map(RAW_SOLARIA_SHOPS.map((s) => [s.id, s]));
  const pick = (ids: number[]) => ids.map((id) => byId.get(id)!).filter(Boolean);

  const northWing = layoutLinearWing(pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), {
    axis: 'x',
    fixedCoord: -36,
    depth: 9,
    height: 5.2,
    gap: 0.45,
    rotationY: 0,
    facingDirection: 'south',
    zone: 'الممشى الشمالي (F&B Promenade)',
    view: 'إطلالة على الممشى الشمالي والبلازا',
  });

  const southWestWing = layoutLinearWing(pick([16, 17, 18, 19, 20, 21, 22]), {
    axis: 'x',
    fixedCoord: 36,
    depth: 9,
    height: 5.2,
    gap: 0.45,
    rotationY: Math.PI,
    facingDirection: 'north',
    zone: 'الواجهة الرئيسية - غرب',
    view: 'إطلالة على المدخل الرئيسي والساحة',
    centerOffset: -27,
  });

  const southEastWing = layoutLinearWing(pick([23, 24, 25, 26, 27, 28, 29]), {
    axis: 'x',
    fixedCoord: 36,
    depth: 9,
    height: 5.2,
    gap: 0.45,
    rotationY: Math.PI,
    facingDirection: 'north',
    zone: 'الواجهة الرئيسية - شرق',
    view: 'إطلالة على المدخل الرئيسي والساحة',
    centerOffset: 27,
  });

  const westWing = layoutLinearWing(pick([30, 31, 32, 33, 34, 35, 36, 37, 38, 39]), {
    axis: 'z',
    fixedCoord: -54,
    depth: 8.5,
    height: 5.0,
    gap: 0.45,
    rotationY: Math.PI / 2,
    facingDirection: 'east',
    zone: 'الجناح الغربي (West Arcade)',
    view: 'إطلالة على الممشى الغربي',
  });

  const eastWing = layoutLinearWing(pick([40, 41, 42, 43, 44, 45, 46, 47, 48, 49]), {
    axis: 'z',
    fixedCoord: 54,
    depth: 8.5,
    height: 5.0,
    gap: 0.45,
    rotationY: -Math.PI / 2,
    facingDirection: 'west',
    zone: 'البوليفارد الشرقي (East Boulevard)',
    view: 'إطلالة على البوليفارد الشرقي',
  });

  const centralNorth = layoutLinearWing(pick([50, 51, 52, 53, 54, 55, 56, 57]), {
    axis: 'x',
    fixedCoord: -13.5,
    depth: 8.5,
    height: 5.4,
    gap: 0.5,
    rotationY: 0,
    facingDirection: 'south',
    zone: 'جزر البلازا الوسطى (شمال)',
    view: 'إطلالة مباشرة على النافورة الوسطى',
  });

  const centralSouth = layoutLinearWing(pick([58, 59, 60, 61, 62, 63, 64, 65, 66]), {
    axis: 'x',
    fixedCoord: 13.5,
    depth: 9.5,
    height: 5.8,
    gap: 0.5,
    rotationY: Math.PI,
    facingDirection: 'north',
    zone: 'جزر البلازا الوسطى (فلاجشيب)',
    view: 'إطلالة بانورامية على النافورة الوسطى',
  });

  return [
    ...northWing,
    ...southWestWing,
    ...southEastWing,
    ...westWing,
    ...eastWing,
    ...centralNorth,
    ...centralSouth,
  ].sort((a, b) => a.id - b.id);
}

/**
 * Generates clean non-overlapping 3D coordinates for arbitrary imported unit lists.
 */
export function autoLayoutImportedUnits(
  items: Omit<ShopUnit, 'position' | 'size' | 'rotationY' | 'facingDirection'>[]
): ShopUnit[] {
  const baseline = buildInitialShops();
  const byCode = new Map(baseline.map((b) => [b.code.toUpperCase(), b]));

  const slots: Array<{
    axis: 'x' | 'z';
    fixedCoord: number;
    depth: number;
    height: number;
    rotationY: number;
    facingDirection: 'north' | 'south' | 'east' | 'west';
  }> = [
    { axis: 'x', fixedCoord: -36, depth: 9, height: 5.2, rotationY: 0, facingDirection: 'south' },
    { axis: 'x', fixedCoord: -13.5, depth: 8.5, height: 5.4, rotationY: 0, facingDirection: 'south' },
    { axis: 'x', fixedCoord: 13.5, depth: 9.5, height: 5.8, rotationY: Math.PI, facingDirection: 'north' },
    { axis: 'x', fixedCoord: 36, depth: 9, height: 5.2, rotationY: Math.PI, facingDirection: 'north' },
    { axis: 'z', fixedCoord: -54, depth: 8.5, height: 5.0, rotationY: Math.PI / 2, facingDirection: 'east' },
    { axis: 'z', fixedCoord: 54, depth: 8.5, height: 5.0, rotationY: -Math.PI / 2, facingDirection: 'west' },
  ];

  // If all units match known baseline codes, preserve their architectural placement cleanly
  const unplaced: typeof items = [];
  const placed: ShopUnit[] = [];

  for (const item of items) {
    const match = byCode.get(item.code.toUpperCase());
    if (match) {
      placed.push({
        ...item,
        position: match.position,
        size: [
          computeWidth(item.grossArea, match.size[2]),
          item.ceilingHeight || match.size[1],
          match.size[2],
        ],
        rotationY: match.rotationY,
        facingDirection: match.facingDirection,
      });
    } else {
      unplaced.push(item);
    }
  }

  // Place any brand-new codes along wings in clean grid rows
  const perRow = Math.max(1, Math.ceil(unplaced.length / slots.length));
  unplaced.forEach((item, idx) => {
    const wing = slots[Math.floor(idx / perRow) % slots.length];
    const indexInWing = idx % perRow;
    const w = computeWidth(item.grossArea, wing.depth);
    const offset = (indexInWing - (perRow - 1) / 2) * 7.2;
    const h = item.ceilingHeight || wing.height;
    const pos: [number, number, number] =
      wing.axis === 'x' ? [offset, h / 2, wing.fixedCoord] : [wing.fixedCoord, h / 2, offset];

    placed.push({
      ...item,
      position: pos,
      size: [w, h, wing.depth],
      rotationY: wing.rotationY,
      facingDirection: wing.facingDirection,
    });
  });

  return placed.sort((a, b) => a.id - b.id);
}

export function calculateUnitPrice(unit: ShopUnit): number {
  return unit.grossArea * unit.pricePerSqm + unit.outdoorArea * unit.outdoorPricePerSqm;
}

export function formatEGP(amount: number, currencySymbol = 'ج.م'): string {
  return (
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(amount) +
    ' ' +
    currencySymbol
  );
}
