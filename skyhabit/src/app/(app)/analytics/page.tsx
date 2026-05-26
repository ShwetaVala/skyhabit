"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, AnalyticsData } from "@/lib/api-client";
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

  if (loading) return <LoadingSkeleton rows={5} />;
  if (!data) return null;

  const maxHeat = Math.max(...data.heatmap.map((h) => h.count), 1);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-primary">Analytics</h2>

      <section className="glass-card rounded-2xl p-4">
        <h3 className="mb-3 font-semibold text-primary">Weekly Productivity</h3>
        <div className="flex h-36 items-end justify-between gap-2">
          {data.weekData.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(d.percent, 4)}%` }}
                className="w-full min-h-[4px] rounded-t-lg bg-gradient-to-t from-primary to-primary-container"
              />
              <span className="text-[10px] text-on-surface-variant">{d.label}</span>
              <span className="text-[10px] font-bold text-primary">{d.percent}%</span>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card rounded-2xl p-4">
        <h3 className="mb-3 font-semibold text-primary">Monthly Heatmap</h3>
        <div className="flex flex-wrap gap-1">
          {data.heatmap.map((h) => (
            <div
              key={h.date}
              title={`${h.date}: ${h.count} completions`}
              className="h-3 w-3 rounded-sm"
              style={{
                backgroundColor: `rgba(0, 102, 134, ${0.15 + (h.count / maxHeat) * 0.85})`,
              }}
            />
          ))}
        </div>
      </section>

      <section className="glass-card rounded-2xl p-4">
        <h3 className="mb-3 font-semibold text-primary">Category Breakdown</h3>
        <div className="space-y-2">
          {Object.entries(data.categoryBreakdown).map(([cat, count]) => (
            <div key={cat} className="flex items-center justify-between">
              <span className="text-sm">{cat}</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${(count / Math.max(...Object.values(data.categoryBreakdown))) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-primary">{count}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card rounded-2xl p-4">
        <div className="mb-2 flex items-center gap-2">
          <Icon name="insights" className="text-primary" />
          <h3 className="font-semibold text-primary">Insights</h3>
        </div>
        <ul className="space-y-2">
          {data.insights.map((insight, i) => (
            <li key={i} className="text-sm text-on-surface-variant">
              • {insight}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-on-surface-variant">
          Total completions: {data.totalCompletions}
        </p>
      </section>
    </div>
  );
}
