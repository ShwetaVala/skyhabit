"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { HabitRow } from "@/components/design/HabitRow";
import { FilterTabs } from "@/components/design/FilterTabs";
import { DayTimeline } from "@/components/habits/DayTimeline";
import {
  HabitFormModal,
  habitToFormValues,
  type HabitFormValues,
} from "@/components/habits/HabitFormModal";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { HabitItem } from "@/lib/api-client";
import { applyReorderTimes } from "@/lib/schedule-utils";
import { completionPercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

const emptyForm: HabitFormValues = habitToFormValues();

export default function HabitsPage() {
  const {
    habits,
    fetchHabits,
    toggleHabit,
    addHabit,
    updateHabit,
    deleteHabit,
    categoryFilter,
    setCategoryFilter,
  } = useAppStore();
  const { categories, loading: catLoading } = useCategories("habit");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"timeline" | "list">("list");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitItem | null>(null);
  const [form, setForm] = useState<HabitFormValues>(emptyForm);
  const [listFilter, setListFilter] = useState("all");
  const [forDayTimeline, setForDayTimeline] = useState(false);

  useEffect(() => {
    fetchHabits().finally(() => setLoading(false));
  }, [fetchHabits, categoryFilter]);

  useEffect(() => {
    if (categories.length && !form.category) {
      setForm((f) => ({ ...f, category: categories[0].name }));
    }
  }, [categories, form.category]);

  const completed = habits.filter((h) => h.completed).length;
  const percent = completionPercent(completed, habits.length);

  const filtered = habits.filter((h) => {
    if (listFilter === "completed") return h.completed;
    if (listFilter === "pending") return !h.completed;
    return true;
  });

  async function handleToggle(id: string) {
    try {
      await toggleHabit(id);
    } catch {
      toast.error("Could not update habit");
    }
  }

  function openCreate(onTimeline = false) {
    setEditing(null);
    setForDayTimeline(onTimeline);
    setForm({
      ...habitToFormValues(),
      category: categories[0]?.name ?? "Personal",
      scheduledTime: onTimeline ? "09:00" : "",
    });
    setModalOpen(true);
  }

  function openEdit(habit: HabitItem, onTimeline = false) {
    setEditing(habit);
    setForDayTimeline(onTimeline);
    setForm(habitToFormValues(habit));
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.title.trim() || !form.category.trim()) {
      toast.error("Title and category required");
      return;
    }
    const payload: Record<string, unknown> = {
      title: form.title.trim(),
      category: form.category.trim(),
      module: form.module,
      priority: form.priority,
      reminderEnabled: form.reminderEnabled,
      repeatType: "daily",
    };
    if (forDayTimeline && form.scheduledTime) {
      payload.scheduledTime = form.scheduledTime;
    } else if (editing) {
      payload.scheduledTime = null;
    }
    try {
      if (editing) {
        await updateHabit(
          editing.id,
          payload as Partial<HabitItem> & { scheduledTime?: string | null }
        );
        toast.success("Habit updated");
      } else {
        const { scheduledTime: _st, ...createPayload } = payload;
        await addHabit(
          forDayTimeline && form.scheduledTime
            ? { ...createPayload, scheduledTime: form.scheduledTime }
            : createPayload
        );
        toast.success("Habit added");
      }
      setModalOpen(false);
      setEditing(null);
    } catch {
      toast.error("Failed to save");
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

  return (
    <>
      <PageContainer>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-display">Habits</h2>
            <p className="text-subtitle">Track and complete your daily routines</p>
          </div>
          <button type="button" onClick={() => openCreate()} className="btn-primary">
            + Add Habit
          </button>
        </div>

        <UiCard className="flex items-center justify-between">
          <div>
            <p className="text-label">Today</p>
            <p className="text-title">
              {completed}/{habits.length} complete
            </p>
          </div>
          <div className="relative">
            <ProgressRing percent={percent} size={56} strokeWidth={4} />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-primary">
              {percent}%
            </span>
          </div>
        </UiCard>

        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1 rounded-xl bg-surface-container-low p-1">
            {(["timeline", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize",
                  view === v ? "bg-white text-primary shadow-sm" : "text-on-surface-variant"
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <FilterTabs
            tabs={[
              { id: "all", label: `All (${habits.length})` },
              { id: "completed", label: `Done (${completed})` },
              { id: "pending", label: `Pending (${habits.length - completed})` },
            ]}
            active={listFilter}
            onChange={setListFilter}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", ...categories.map((c) => c.name)].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategoryFilter(cat);
                fetchHabits({ category: cat !== "all" ? cat : undefined });
              }}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                categoryFilter === cat
                  ? "sky-gradient-bg text-white"
                  : "ui-card !py-1"
              )}
            >
              {cat === "all" ? "All categories" : cat}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : habits.length === 0 ? (
          <div className="text-center">
            <EmptyState
              icon="check_circle"
              title="No habits yet"
              description="Add habits or complete onboarding."
            />
            <button
              type="button"
              onClick={() => openCreate()}
              className="btn-primary mt-4"
            >
              + Add habit
            </button>
          </div>
        ) : view === "timeline" ? (
          <UiCard padding="md">
            <DayTimeline
              habits={filtered}
              onToggle={handleToggle}
              onEdit={(h) => openEdit(h, true)}
              onDelete={handleDelete}
              onReorder={handleReorder}
              onAdd={() => openCreate(true)}
              maxHeight={520}
            />
          </UiCard>
        ) : (
          <UiCard>
            {filtered.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                onToggle={() => handleToggle(habit.id)}
                onEdit={() => openEdit(habit, false)}
                onDelete={() => handleDelete(habit)}
              />
            ))}
          </UiCard>
        )}
      </PageContainer>

      <HabitFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
          setForDayTimeline(false);
        }}
        title={
          forDayTimeline
            ? editing
              ? "Edit schedule time"
              : "Add to day timeline"
            : editing
              ? "Edit habit"
              : "New habit"
        }
        values={form}
        onChange={setForm}
        categories={categories}
        catLoading={catLoading}
        onSubmit={handleSave}
        submitLabel={editing ? "Save changes" : "Add habit"}
        showScheduledTime={forDayTimeline}
      />
    </>
  );
}
