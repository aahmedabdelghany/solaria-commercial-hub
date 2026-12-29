import { AnalyticsState } from '../types';

export const DEFAULT_ANALYTICS: AnalyticsState = {
  totalViews: 0,
  unitViews: {},
  filterDemand: {},
  smartMatchSearches: 0,
  compareActions: 0,
  favoriteActions: 0,
  shareActions: 0,
  lastUpdated: new Date().toISOString(),
};

export function trackUnitView(state: AnalyticsState, unitCode: string): AnalyticsState {
  return {
    ...state,
    totalViews: state.totalViews + 1,
    unitViews: {
      ...state.unitViews,
      [unitCode]: (state.unitViews[unitCode] ?? 0) + 1,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function trackFilterDemand(state: AnalyticsState, filterKey: string): AnalyticsState {
  return {
    ...state,
    filterDemand: {
      ...state.filterDemand,
      [filterKey]: (state.filterDemand[filterKey] ?? 0) + 1,
    },
    lastUpdated: new Date().toISOString(),
  };
}
