"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { HabitList } from "@/components/habits/HabitList";
import { CategoryChips } from "@/components/habits/CategoryChips";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Fab } from "@/components/ui/Fab";
import { Modal } from "@/components/ui/Modal";
import { CategorySelect } from "@/components/forms/CategorySelect";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { completionPercent } from "@/lib/utils";
import { HABIT_MODULES, PRIORITIES, REPEAT_TYPES } from "@/lib/constants";

export default function HabitsPage() {
  const {
    habits,
    fetchHabits,
    toggleHabit,
    addHabit,
    categoryFilter,
    setCategoryFilter,
  } = useAppStore();
  const { categories, loading: catLoading, refresh: refreshCats } =
    useCategories("habit");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [module, setModule] = useState<string>("general");
  const [priority, setPriority] = useState<string>("medium");
  const [repeatType, setRepeatType] = useState<string>("daily");

  useEffect(() => {
    fetchHabits().finally(() => setLoading(false));
  }, [fetchHabits, categoryFilter]);

  useEffect(() => {
    if (categories.length && !category) {
      setCategory(categories[0].name);
    }
  }, [categories, category]);

  const completed = habits.filter((h) => h.completed).length;
  const percent = completionPercent(completed, habits.length);

  async function handleAdd() {
    if (!title.trim() || !category.trim()) {
      toast.error("Title and category are required");
      return;
    }
    try {
      await addHabit({
        title: title.trim(),
        category: category.trim(),
        module,
        priority,
        repeatType,
      });
      toast.success("Habit added!");
      setModalOpen(false);
      setTitle("");
      refreshCats();
    } catch {
      toast.error("Failed to add habit");
    }
  }

  return (
    <>
      <section className="glass-card mb-6 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-primary">Today&apos;s habits</h2>
            <p className="text-sm text-on-surface-variant">
              {completed} of {habits.length} completed
            </p>
          </div>
          <div className="relative shrink-0">
            <ProgressRing percent={percent} />
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-primary">
              {percent}%
            </span>
          </div>
        </div>
      </section>

      <CategoryChips
        categories={categories}
        active={categoryFilter}
        loading={catLoading}
        onChange={(cat) => {
          setCategoryFilter(cat);
          fetchHabits({ category: cat !== "all" ? cat : undefined });
        }}
      />

      {loading ? (
        <LoadingSkeleton />
      ) : habits.length === 0 ? (
        <EmptyState
          icon="check_circle"
          title="No habits yet"
          description="Create habits for study, work, fitness, or any goal you choose."
        />
      ) : (
        <HabitList habits={habits} onToggle={toggleHabit} />
      )}

      <Fab onClick={() => setModalOpen(true)} label="ADD HABIT" />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New habit">
        <div className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Habit name"
            className="w-full rounded-xl bg-surface-container-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
            maxLength={120}
          />
          {!catLoading && (
            <CategorySelect
              categories={
                categories.length
                  ? categories
                  : [{ id: "0", name: "Personal" }]
              }
              value={category}
              onChange={setCategory}
            />
          )}
          <label className="block text-sm font-medium">Plan type</label>
          <select
            value={module}
            onChange={(e) => setModule(e.target.value)}
            className="w-full rounded-xl bg-surface-container-low px-4 py-3"
          >
            {HABIT_MODULES.map((m) => (
              <option key={m} value={m}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl bg-surface-container-low px-4 py-3 text-sm"
              aria-label="Priority"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={repeatType}
              onChange={(e) => setRepeatType(e.target.value)}
              className="rounded-xl bg-surface-container-low px-4 py-3 text-sm"
              aria-label="Repeat"
            >
              {REPEAT_TYPES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-white"
          >
            Add habit
          </button>
        </div>
      </Modal>
    </>
  );
}
