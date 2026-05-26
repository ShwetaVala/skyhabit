"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { PageContainer } from "@/components/layout/PageContainer";
import { StatCard } from "@/components/ui/StatCard";
import { DayTimeline } from "@/components/habits/DayTimeline";
import { HabitRow } from "@/components/design/HabitRow";
import { FilterTabs } from "@/components/design/FilterTabs";
import { UiCard } from "@/components/design/UiCard";
import {
  HabitFormModal,
  habitToFormValues,
  type HabitFormValues,
} from "@/components/habits/HabitFormModal";
import { useCategories } from "@/hooks/useCategories";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Icon } from "@/components/ui/Icon";
import { HabitItem } from "@/lib/api-client";
import { applyReorderTimes } from "@/lib/schedule-utils";
const categoryIcon: Record<string, string> = {
  Personal: "person",
  "Health & Fitness": "fitness_center",
  "Study & Learning": "school",
  "Work & Career": "work",
  "Wellness & Mindfulness": "spa",
  "Daily Routine": "event_repeat",
};

export default function DashboardPage() {
  const {
    dashboard,
    fetchDashboard,
    habits,
    fetchHabits,
    toggleHabit,
    updateHabit,
    deleteHabit,
  } = useAppStore();
  const { categories } = useCategories("habit");
  const [loading, setLoading] = useState(true);
  const [habitFilter, setHabitFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitItem | null>(null);
  const [form, setForm] = useState<HabitFormValues>(habitToFormValues());
  const [forDayTimeline, setForDayTimeline] = useState(false);

  useEffect(() => {
    Promise.all([fetchDashboard(), fetchHabits()]).finally(() =>
      setLoading(false)
    );
  }, [fetchDashboard, fetchHabits]);

  if (loading) {
    return (
      <PageContainer>
        <LoadingSkeleton rows={6} />
      </PageContainer>
    );
  }

  if (!dashboard) return null;

  const productivityScore = Math.round(
    (dashboard.todayCompletion + dashboard.wellnessCompletion) / 2
  );
  const streak = dashboard.topStreaks?.[0]?.current ?? 0;
  const maxHeat = Math.max(...dashboard.weekData.map((d) => d.percent), 1);

  const categoryMap = habits.reduce<Record<string, { done: number; total: number }>>(
    (acc, h) => {
      if (!acc[h.category]) acc[h.category] = { done: 0, total: 0 };
      acc[h.category].total += 1;
      if (h.completed) acc[h.category].done += 1;
      return acc;
    },
    {}
  );
  const topCategories = Object.entries(categoryMap).slice(0, 5);

  const filteredHabits = habits.filter((h) => {
    if (habitFilter === "completed") return h.completed;
    if (habitFilter === "pending") return !h.completed;
    return true;
  });

  const completedCount = habits.filter((h) => h.completed).length;

  async function handleToggle(id: string) {
    try {
      await toggleHabit(id);
    } catch {
      toast.error("Could not update habit");
    }
  }

  function openEdit(habit: HabitItem, onTimeline = false) {
    setEditing(habit);
    setForDayTimeline(onTimeline);
    setForm(habitToFormValues(habit));
    setModalOpen(true);
  }

  async function handleSave() {
    if (!editing || !form.title.trim()) return;
    const data: Record<string, unknown> = {
      title: form.title.trim(),
      category: form.category,
      priority: form.priority,
      reminderEnabled: form.reminderEnabled,
    };
    if (forDayTimeline && form.scheduledTime) {
      data.scheduledTime = form.scheduledTime;
    } else if (!forDayTimeline) {
      data.scheduledTime = null;
    }
    try {
      await updateHabit(
        editing.id,
        data as Partial<HabitItem> & { scheduledTime?: string | null }
      );
      toast.success("Habit updated");
      setModalOpen(false);
      setEditing(null);
    } catch {
      toast.error("Failed to update");
    }
  }

  async function handleDelete(habit: HabitItem) {
    if (!confirm(`Delete "${habit.title}"?`)) return;
    try {
      await deleteHabit(habit.id);
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  }

  async function handleReorder(reordered: HabitItem[]) {
    try {
      await Promise.all(
        applyReorderTimes(reordered).map((patch) =>
          updateHabit(patch.id, {
            order: patch.order,
            scheduledTime: patch.scheduledTime,
          })
        )
      );
      await fetchHabits();
    } catch {
      toast.error("Could not reorder");
      await fetchHabits();
    }
  }

  const scheduleHabits =
    habits.filter((h) => h.scheduledTime).length > 0
      ? habits.filter((h) => h.scheduledTime)
      : habits;

  return (
    <PageContainer>
      <div className="dash-kpi-row">
        <StatCard
          highlight
          progressPercent={dashboard.todayCompletion}
          label="Today's Progress"
          value={`${dashboard.habitsCompleted}/${dashboard.habitsTotal}`}
          sub="habits completed"
          icon="check_circle"
        />
        <StatCard
          label="Current Streak"
          value={`${streak} days`}
          sub="Keep it going!"
          icon="local_fire_department"
          iconClassName="text-amber-500"
        />
        <StatCard
          label="Productivity Score"
          value={productivityScore}
          sub="Excellent"
          icon="insights"
          trend="↑ 12% vs yesterday"
        />
        <StatCard
          purple
          progressPercent={dashboard.xpProgress}
          label="Level"
          value={`Level ${dashboard.user.level}`}
          sub={`${dashboard.xpProgress} / 100 XP`}
          icon="emoji_events"
        />
      </div>

      <div className="dash-main-grid">
        <UiCard padding="md">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Today&apos;s Schedule</h2>
            <Link href="/planner" className="text-xs font-semibold text-primary">
              Planner →
            </Link>
          </div>
          <DayTimeline
            habits={scheduleHabits}
            onToggle={handleToggle}
            onEdit={(h) => openEdit(h, true)}
            onDelete={handleDelete}
            onReorder={handleReorder}
            compact
            maxHeight={380}
          />
        </UiCard>

        <div className="page-stack !gap-4">
          <UiCard padding="md">
            <h2 className="section-title mb-3">Weekly Heatmap</h2>
            <div className="grid grid-cols-7 gap-1">
              {dashboard.weekData.map((d) => (
                <div key={d.date} className="space-y-1">
                  <div className="grid grid-cols-1 gap-1">
                    {[0, 1, 2, 3].map((row) => (
                      <div
                        key={row}
                        className="heatmap-cell w-full"
                        style={{
                          backgroundColor: `rgba(11, 142, 196, ${
                            0.15 + (d.percent / maxHeat) * (0.2 + row * 0.15)
                          })`,
                        }}
                      />
                    ))}
                  </div>
                  <span className="block text-center text-[9px] text-on-surface-variant">
                    {d.label}
                  </span>
                </div>
              ))}
            </div>
          </UiCard>

          <UiCard padding="md">
            <h2 className="section-title mb-3">Categories</h2>
            <ul className="space-y-3">
              {topCategories.map(([cat, { done, total }]) => (
                <li key={cat} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-container/60 text-primary">
                    <Icon name={categoryIcon[cat] ?? "category"} size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{cat}</span>
                      <span className="text-on-surface-variant">
                        {done}/{total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-container">
                      <div
                        className="h-full rounded-full sky-gradient-bg"
                        style={{ width: `${total ? (done / total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href="/habits"
              className="btn-ghost mt-4 w-full text-center text-xs"
            >
              View All Categories
            </Link>
          </UiCard>
        </div>
      </div>

      <UiCard padding="md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Habits</h2>
          <div className="flex flex-wrap items-center gap-2">
            <FilterTabs
              tabs={[
                { id: "all", label: `All (${habits.length})` },
                { id: "completed", label: `Completed (${completedCount})` },
                {
                  id: "pending",
                  label: `Pending (${habits.length - completedCount})`,
                },
              ]}
              active={habitFilter}
              onChange={setHabitFilter}
            />
            <Link href="/habits" className="btn-primary !py-2 !text-xs">
              <Icon name="add" size={16} className="text-white" />
              Add Habit
            </Link>
          </div>
        </div>
        <div>
          {filteredHabits.length === 0 ? (
            <p className="py-6 text-center text-sm text-on-surface-variant">
              No habits in this view.
            </p>
          ) : (
            filteredHabits.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                onToggle={() => handleToggle(habit.id)}
                onEdit={() => openEdit(habit, false)}
                onDelete={() => handleDelete(habit)}
              />
            ))
          )}
        </div>
      </UiCard>

      <HabitFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
          setForDayTimeline(false);
        }}
        title={forDayTimeline ? "Edit schedule time" : "Edit habit"}
        values={form}
        onChange={setForm}
        categories={categories}
        catLoading={false}
        onSubmit={handleSave}
        submitLabel="Save changes"
        showScheduledTime={forDayTimeline}
      />
    </PageContainer>
  );
}
