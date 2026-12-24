export type UnitCategory = 'shop' | 'restaurant';

export type UnitStatus = 'available' | 'reserved' | 'sold';

export type CameraMode = 'orbit' | 'top' | 'street' | 'inside';

export type LightingPreset = 'day' | 'golden' | 'night';

export type StorefrontTheme = 'modern' | 'cafe' | 'luxury' | 'medical';

export interface ShopUnit {
  id: number;
  code: string;
  category: UnitCategory;
  grossArea: number;
  outdoorArea: number;
  zone: string;
  status: UnitStatus;
  pricePerSqm: number;
  outdoorPricePerSqm: number;
  ceilingHeight: number;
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
}
