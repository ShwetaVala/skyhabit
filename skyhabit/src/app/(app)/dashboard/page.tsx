"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { HabitList } from "@/components/habits/HabitList";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Icon } from "@/components/ui/Icon";

export default function DashboardPage() {
  const { dashboard, fetchDashboard, habits, fetchHabits, toggleHabit, user } =
    useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchDashboard(), fetchHabits()]).finally(() =>
      setLoading(false)
    );
  }, [fetchDashboard, fetchHabits]);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (!dashboard) return null;

  const routineHabits = habits.slice(0, 4);
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-6"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
          Good day, {firstName}
        </p>
        <h2 className="mt-1 text-2xl font-bold sky-gradient-text">
          Today&apos;s focus
        </h2>
        <div className="mt-4 flex items-center gap-6">
          <div className="relative shrink-0">
            <ProgressRing percent={dashboard.todayCompletion} size={96} />
            <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-primary">
              {dashboard.todayCompletion}%
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm text-on-surface-variant">
              {dashboard.habitsCompleted} of {dashboard.habitsTotal} habits
            </p>
            <p className="text-sm text-on-surface-variant">
              {dashboard.tasksCompleted} of {dashboard.tasksTotal} tasks
            </p>
            {dashboard.focusHabit && (
              <p className="mt-2 truncate font-semibold text-primary">
                Focus: {dashboard.focusHabit.title}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-container/50 px-3 py-1 text-xs font-bold text-primary">
                Lvl {dashboard.user.level}
              </span>
              <span className="text-xs text-on-surface-variant">
                {dashboard.xpProgress}/100 XP
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-4"
        >
          <Icon name="bolt" className="text-primary" />
          <p className="mt-2 text-2xl font-bold text-primary">
            {dashboard.user.xp}
          </p>
          <p className="text-xs text-on-surface-variant">Total XP</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card rounded-2xl p-4"
        >
          <Icon name="spa" className="text-tertiary" />
          <p className="mt-2 text-2xl font-bold text-tertiary">
            {dashboard.wellnessCompletion}%
          </p>
          <p className="text-xs text-on-surface-variant">Wellness score</p>
        </motion.div>
      </div>

      <motion.blockquote
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="glass-card rounded-2xl border-l-4 border-primary p-5 italic text-on-surface-variant"
      >
        &ldquo;{dashboard.quote}&rdquo;
      </motion.blockquote>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-primary">Weekly trend</h3>
          <Link href="/analytics" className="text-xs font-semibold text-primary">
            View all
          </Link>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div
            className="flex h-32 items-end justify-between gap-2"
            role="img"
            aria-label="Weekly completion chart"
          >
            {dashboard.weekData.map((d) => (
              <div
                key={d.date}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <div
                  className="w-full min-h-[4px] rounded-t-lg bg-gradient-to-t from-primary to-primary-container"
                  style={{ height: `${Math.max(d.percent, 4)}%` }}
                />
                <span className="text-[10px] text-on-surface-variant">
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {routineHabits.length > 0 && (
        <section>
          <h3 className="mb-3 font-bold text-primary">Today&apos;s routine</h3>
          <HabitList habits={routineHabits} onToggle={toggleHabit} />
        </section>
      )}

      <Link
        href="/rewards"
        className="glass-card flex items-center justify-between rounded-2xl p-4 transition-opacity hover:opacity-90"
      >
        <div className="flex items-center gap-3">
          <Icon name="emoji_events" className="text-2xl text-amber-500" />
          <span className="font-semibold">Rewards & badges</span>
        </div>
        <Icon name="chevron_right" />
      </Link>
    </div>
  );
}
