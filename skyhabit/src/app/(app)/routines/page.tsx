"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { Icon } from "@/components/ui/Icon";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { HabitItem } from "@/lib/api-client";
import { completionPercent } from "@/lib/utils";

const ROUTINE_GROUPS = [
  {
    id: "morning",
    title: "Morning routine",
    icon: "wb_twilight",
    gradient: "from-amber-50 to-orange-50 border-amber-100",
    match: (h: HabitItem) => {
      const t = h.scheduledTime ?? "";
      const hour = parseInt(t.split(":")[0] || "12", 10);
      return hour < 12;
    },
  },
  {
    id: "work",
    title: "Work routine",
    icon: "work",
    gradient: "from-sky-50 to-blue-50 border-sky-100",
    match: (h: HabitItem) =>
      h.category.toLowerCase().includes("work") || h.module === "work",
  },
  {
    id: "study",
    title: "Study routine",
    icon: "school",
    gradient: "from-violet-50 to-purple-50 border-violet-100",
    match: (h: HabitItem) =>
      h.category.toLowerCase().includes("study") || h.module === "study",
  },
  {
    id: "evening",
    title: "Evening routine",
    icon: "nightlight",
    gradient: "from-indigo-50 to-slate-50 border-indigo-100",
    match: (h: HabitItem) => {
      const t = h.scheduledTime ?? "";
      const hour = parseInt(t.split(":")[0] || "0", 10);
      return hour >= 17;
    },
  },
];

export default function RoutinesPage() {
  const { habits, fetchHabits, toggleHabit } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHabits().finally(() => setLoading(false));
  }, [fetchHabits]);

  async function handleToggle(id: string) {
    try {
      await toggleHabit(id);
    } catch {
      toast.error("Could not update");
    }
  }

  if (loading) {
    return (
      <PageContainer>
        <LoadingSkeleton rows={4} />
      </PageContainer>
    );
  }

  const unassigned = habits.filter(
    (h) => !ROUTINE_GROUPS.some((g) => g.match(h))
  );

  return (
    <PageContainer>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-display">Routines</h2>
          <p className="text-subtitle">Structured blocks for your day</p>
        </div>
        <Link href="/habits" className="btn-primary">
          <Icon name="add" size={16} className="text-white" />
          Manage habits
        </Link>
      </div>

      <div className="page-stack">
        {ROUTINE_GROUPS.map((group, gi) => {
          const items = habits.filter(group.match);
          if (items.length === 0) return null;
          const done = items.filter((h) => h.completed).length;
          const pct = completionPercent(done, items.length);

          return (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.05 }}
            >
              <UiCard className={`bg-gradient-to-br ${group.gradient}`}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-primary shadow-sm">
                      <Icon name={group.icon} size={20} />
                    </div>
                    <div>
                      <h3 className="text-title">{group.title}</h3>
                      <p className="text-xs text-on-surface-variant">
                        {done}/{items.length} complete · {pct}%
                      </p>
                    </div>
                  </div>
                  <div className="h-2 w-24 overflow-hidden rounded-full bg-white/60">
                    <div
                      className="h-full rounded-full sky-gradient-bg"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <ul className="space-y-2">
                  {items.map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2"
                    >
                      <span
                        className={`text-sm font-medium ${
                          h.completed ? "line-through text-on-surface-variant" : ""
                        }`}
                      >
                        {h.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggle(h.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                          h.completed
                            ? "border-primary bg-primary text-white"
                            : "border-outline-variant bg-white"
                        }`}
                      >
                        {h.completed && (
                          <Icon name="check" size={14} className="text-white" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </UiCard>
            </motion.div>
          );
        })}

        {unassigned.length > 0 && (
          <UiCard>
            <h3 className="section-title mb-3">Other habits</h3>
            <ul className="space-y-2">
              {unassigned.map((h) => (
                <li
                  key={h.id}
                  className="flex items-center justify-between rounded-xl bg-surface-container-low px-3 py-2"
                >
                  <span className="text-sm font-medium">{h.title}</span>
                  <button
                    type="button"
                    onClick={() => handleToggle(h.id)}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                      h.completed
                        ? "border-primary bg-primary"
                        : "border-outline-variant"
                    }`}
                  >
                    {h.completed && (
                      <Icon name="check" size={14} className="text-white" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </UiCard>
        )}
      </div>
    </PageContainer>
  );
}
