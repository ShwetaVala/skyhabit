"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, AnalyticsData } from "@/lib/api-client";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { StatCard } from "@/components/ui/StatCard";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Icon } from "@/components/ui/Icon";

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <LoadingSkeleton rows={5} />
      </PageContainer>
    );
  }
  if (!data) return null;

  const maxHeat = Math.max(...data.heatmap.map((h) => h.count), 1);
  const maxCat = Math.max(...Object.values(data.categoryBreakdown), 1);
  const weekAvg = Math.round(
    data.weekData.reduce((s, d) => s + d.percent, 0) / (data.weekData.length || 1)
  );

  return (
    <PageContainer>
      <div>
        <h2 className="text-display">Stats</h2>
        <p className="text-subtitle">Your productivity at a glance</p>
      </div>

      <div className="dash-kpi-row">
        <StatCard label="Week avg" value={`${weekAvg}%`} sub="completion" icon="insights" />
        <StatCard label="Total" value={data.totalCompletions} sub="all time" icon="check_circle" />
        <StatCard
          label="Categories"
          value={Object.keys(data.categoryBreakdown).length}
          sub="tracked"
          icon="category"
        />
        <StatCard
          purple
          progressPercent={Math.min(100, weekAvg)}
          label="Score"
          value={weekAvg}
          sub="productivity"
          icon="emoji_events"
        />
      </div>

      <div className="page-two-col">
        <UiCard>
          <h3 className="section-title mb-3">Weekly productivity</h3>
          <div className="flex h-36 items-end justify-between gap-1.5">
            {data.weekData.map((d, i) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(d.percent, 6)}%` }}
                  transition={{ delay: i * 0.04, duration: 0.45 }}
                  className="w-full max-w-10 rounded-t-lg sky-gradient-bg"
                  style={{ minHeight: 4 }}
                />
                <span className="text-[9px] text-on-surface-variant">{d.label}</span>
                <span className="text-[9px] font-bold text-primary">{d.percent}%</span>
              </div>
            ))}
          </div>
        </UiCard>

        <UiCard>
          <h3 className="section-title mb-3">Monthly heatmap</h3>
          <div className="flex flex-wrap gap-1">
            {data.heatmap.map((h) => (
              <div
                key={h.date}
                title={`${h.date}: ${h.count}`}
                className="heatmap-cell h-2.5 w-2.5"
                style={{
                  backgroundColor: `rgba(11, 142, 196, ${0.1 + (h.count / maxHeat) * 0.9})`,
                }}
              />
            ))}
          </div>
        </UiCard>
      </div>

      <UiCard>
        <h3 className="section-title mb-4">Category breakdown</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(data.categoryBreakdown).map(([cat, count]) => (
            <div key={cat}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold">{cat}</span>
                <span className="font-bold text-primary">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-container">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(count / maxCat) * 100}%` }}
                  className="h-full rounded-full sky-gradient-bg"
                />
              </div>
            </div>
          ))}
        </div>
      </UiCard>

      <UiCard>
        <div className="mb-3 flex items-center gap-2">
          <Icon name="insights" size={20} className="text-primary" />
          <h3 className="section-title">Insights</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {data.insights.map((insight, i) => (
            <p
              key={i}
              className="rounded-xl bg-surface-container-low px-3 py-2.5 text-sm text-on-surface-variant"
            >
              {insight}
            </p>
          ))}
        </div>
      </UiCard>
    </PageContainer>
  );
}
