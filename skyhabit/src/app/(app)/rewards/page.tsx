"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, RewardsData } from "@/lib/api-client";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Icon } from "@/components/ui/Icon";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function RewardsPage() {
  const [data, setData] = useState<RewardsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRewards().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <LoadingSkeleton rows={4} />
      </PageContainer>
    );
  }
  if (!data) return null;

  const xpPercent = data.xp % 100;

  return (
    <PageContainer>
      <div>
        <h2 className="text-display">Rewards</h2>
        <p className="text-subtitle">Badges, XP, and achievements</p>
      </div>

      <UiCard className="flex items-center gap-5">
        <div className="relative shrink-0">
          <ProgressRing percent={xpPercent} size={80} strokeWidth={5} />
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-primary">
            {data.level}
          </span>
        </div>
        <div>
          <p className="text-title">Level {data.level}</p>
          <p className="text-sm text-on-surface-variant">{data.xp} total XP</p>
          <p className="text-xs text-on-surface-variant">
            {100 - xpPercent} XP to next level
          </p>
        </div>
      </UiCard>

      <UiCard>
        <h3 className="section-title mb-3">Badges</h3>
        {data.rewards.length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            Complete habits to earn your first badge.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {data.rewards.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className="rounded-xl bg-surface-container-low p-3 text-center"
              >
                <Icon name={r.icon} size={28} className="mx-auto text-amber-500" />
                <p className="mt-1 text-xs font-bold">{r.title}</p>
              </motion.div>
            ))}
          </div>
        )}
      </UiCard>

      <UiCard>
        <h3 className="section-title mb-3">Achievements</h3>
        <ul className="space-y-2">
          {data.achievements.map((a) => (
            <li
              key={a.id}
              className={`flex items-center gap-3 rounded-xl p-3 ${
                a.unlocked ? "habit-complete-glow bg-primary-container/20" : "bg-surface-container-low"
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  a.unlocked ? "sky-gradient-bg" : "bg-surface-container"
                }`}
              >
                <Icon
                  name={a.unlocked ? "emoji_events" : "lock"}
                  size={18}
                  className={a.unlocked ? "text-white" : "text-on-surface-variant"}
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-on-surface-variant">{a.description}</p>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full sky-gradient-bg rounded-full"
                    style={{
                      width: `${Math.min(100, (a.progress / a.target) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </UiCard>
    </PageContainer>
  );
}
