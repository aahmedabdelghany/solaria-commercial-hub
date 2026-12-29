import { BarChart3, Eye, GitCompare, Heart, RotateCcw, Share2, Sparkles, Users } from 'lucide-react';
import { AnalyticsState, LeadInquiry } from '../../types';

interface AnalyticsTabProps {
  analytics: AnalyticsState;
  leads: LeadInquiry[];
  onResetAnalytics: () => void;
}

export function AnalyticsTab({ analytics, leads, onResetAnalytics }: AnalyticsTabProps) {
  const conversionRate =
    analytics.totalViews > 0
      ? ((leads.length / analytics.totalViews) * 100).toFixed(1)
      : '0.0';

  const topUnits = Object.entries(analytics.unitViews)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxViews = Math.max(1, ...topUnits.map(([, v]) => v));

  const topFilters = Object.entries(analytics.filterDemand)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const maxDemand = Math.max(1, ...topFilters.map(([, v]) => v));

  return (
    <div className="space-y-4 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-white">تحليلات سلوك العملاء (Live Local Analytics)</h4>
          <p className="text-[11px] text-slate-400">
            يتم تسجيل كل ضغطة على وحدة أو فلتر أو مقارنة فعلياً من استخدام العملاء على هذا الجهاز.
          </p>
        </div>
        <button
          onClick={onResetAnalytics}
          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300 hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>تصفير الإحصائيات</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Eye className="h-4 w-4 text-sky-400" />
            <span>مشاهدات الوحدات</span>
          </div>
          <div className="mt-1.5 text-2xl font-black text-white">{analytics.totalViews}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Users className="h-4 w-4 text-emerald-400" />
            <span>طلبات الحجز</span>
          </div>
          <div className="mt-1.5 text-2xl font-black text-emerald-400">{leads.length}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
          <div className="flex items-center gap-1.5 text-slate-400">
            <BarChart3 className="h-4 w-4 text-amber-400" />
            <span>معدل التحويل</span>
          </div>
          <div className="mt-1.5 text-2xl font-black text-amber-300">{conversionRate}%</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <span>عمليات Smart Match</span>
          </div>
          <div className="mt-1.5 text-2xl font-black text-indigo-300">{analytics.smartMatchSearches}</div>
        </div>
      </div>

      {/* Secondary Engagement Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Heart className="h-4 w-4 text-rose-400" />
            المفضلة
          </span>
          <strong className="text-sm text-white">{analytics.favoriteActions}</strong>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <GitCompare className="h-4 w-4 text-sky-400" />
            المقارنات
          </span>
          <strong className="text-sm text-white">{analytics.compareActions}</strong>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Share2 className="h-4 w-4 text-emerald-400" />
            المشاركات
          </span>
          <strong className="text-sm text-white">{analytics.shareActions}</strong>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <h5 className="font-bold text-white">أكثر الوحدات طلباً ومشاهدة</h5>
          {topUnits.length === 0 ? (
            <p className="py-6 text-center text-slate-500">لم تُسجل مشاهدات وحدات بعد.</p>
          ) : (
            topUnits.map(([code, count]) => (
              <div key={code} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-bold text-sky-300">{code}</span>
                  <span className="text-slate-300">{count} مشاهدة</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-500"
                    style={{ width: `${(count / maxViews) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <h5 className="font-bold text-white">أكثر الفلاتر والأنشطة طلباً</h5>
          {topFilters.length === 0 ? (
            <p className="py-6 text-center text-slate-500">لم تُسجل تفاعلات فلاتر بعد.</p>
          ) : (
            topFilters.map(([filterKey, count]) => (
              <div key={filterKey} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-amber-300">{filterKey}</span>
                  <span className="text-slate-300">{count} مرة</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${(count / maxDemand) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
