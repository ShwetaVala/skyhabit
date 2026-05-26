"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { StatCard } from "@/components/ui/StatCard";
import { DayTimeline } from "@/components/habits/DayTimeline";
import {
  HabitFormModal,
  habitToFormValues,
  type HabitFormValues,
} from "@/components/habits/HabitFormModal";
import { TaskList } from "@/components/tasks/TaskList";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { HabitItem } from "@/lib/api-client";
import { applyReorderTimes } from "@/lib/schedule-utils";
import { completionPercent } from "@/lib/utils";
import { format } from "date-fns";

export default function TodayPage() {
  const {
    habits,
    tasks,
    fetchHabits,
    fetchTasks,
    toggleHabit,
    toggleTask,
    dashboard,
    fetchDashboard,
    updateHabit,
    deleteHabit,
  } = useAppStore();
  const { categories } = useCategories("habit");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitItem | null>(null);
  const [form, setForm] = useState<HabitFormValues>(habitToFormValues());
  const [forDayTimeline, setForDayTimeline] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");

  useEffect(() => {
    Promise.all([fetchHabits(), fetchTasks(today), fetchDashboard()]).finally(
      () => setLoading(false)
    );
  }, [fetchHabits, fetchTasks, fetchDashboard, today]);

  const completed = habits.filter((h) => h.completed).length;
  const percent = completionPercent(completed, habits.length);

  async function handleToggle(id: string) {
    try {
      await toggleHabit(id);
    } catch {
      toast.error("Could not update");
    }
  }

  function openEdit(habit: HabitItem, onTimeline = true) {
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

  if (loading) {
    return (
      <PageContainer>
        <LoadingSkeleton rows={4} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          highlight
          progressPercent={percent}
          label="Today"
          value={`${completed}/${habits.length}`}
          sub="habits done"
          icon="check_circle"
        />
        <StatCard
          label="Tasks"
          value={`${tasks.filter((t) => t.completed).length}/${tasks.length}`}
          sub="planner items"
          icon="task_alt"
        />
        <StatCard
          label="Streak"
          value={`${dashboard?.topStreaks?.[0]?.current ?? 0}d`}
          sub="best active"
          icon="local_fire_department"
          iconClassName="text-amber-500"
        />
      </div>

      <UiCard padding="md">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Today&apos;s timeline</h2>
          <Link href="/habits" className="text-xs font-semibold text-primary">
            All habits
          </Link>
        </div>
        <DayTimeline
          habits={habits}
          onToggle={handleToggle}
          onEdit={(h) => openEdit(h, true)}
          onDelete={handleDelete}
          onReorder={handleReorder}
          maxHeight={480}
        />
      </UiCard>

      <UiCard padding="md">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Tasks</h2>
          <Link href="/planner" className="text-xs font-semibold text-primary">
            Open planner
          </Link>
        </div>
        {tasks.length === 0 ? (
          <p className="py-4 text-center text-sm text-on-surface-variant">
            No tasks scheduled.{" "}
            <Link href="/planner" className="font-semibold text-primary">
              Add one
            </Link>
          </p>
        ) : (
          <TaskList tasks={tasks} onToggle={toggleTask} label="Today tasks" />
        )}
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
