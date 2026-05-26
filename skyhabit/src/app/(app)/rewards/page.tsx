"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, RewardsData } from "@/lib/api-client";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Icon } from "@/components/ui/Icon";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function RewardsPage() {
  const [data, setData] = useState<RewardsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRewards().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (!data) return null;

  const xpPercent = data.xp % 100;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-primary">Rewards & Streaks</h2>

      <section className="glass-card flex items-center gap-6 rounded-2xl p-6">
        <div className="relative">
          <ProgressRing percent={xpPercent} size={88} />
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-primary">
            {data.level}
          </span>
        </div>
        <div>
          <p className="font-bold text-primary">Level {data.level}</p>
          <p className="text-sm text-on-surface-variant">{data.xp} total XP</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {100 - xpPercent} XP to next level
          </p>
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-semibold text-primary">Badges Earned</h3>
        {data.rewards.length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            Complete habits to earn your first badge!
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {data.rewards.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card flex flex-col items-center rounded-2xl p-4 text-center"
              >
                <Icon name={r.icon} className="text-3xl text-amber-500" />
                <p className="mt-2 text-sm font-bold">{r.title}</p>
                <p className="text-xs text-on-surface-variant">{r.description}</p>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-3 font-semibold text-primary">Achievements</h3>
        <div className="space-y-3">
          {data.achievements.map((a) => (
            <div
              key={a.id}
              className={`glass-card flex items-center gap-4 rounded-2xl p-4 ${
                a.unlocked ? "ring-1 ring-primary/30" : "opacity-70"
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  a.unlocked ? "bg-primary text-white" : "bg-surface-container"
                }`}
              >
                <Icon
                  name={a.unlocked ? "emoji_events" : "lock"}
                  className={a.unlocked ? "text-white" : ""}
                />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{a.title}</p>
                <p className="text-xs text-on-surface-variant">{a.description}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${Math.min(100, (a.progress / a.target) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
