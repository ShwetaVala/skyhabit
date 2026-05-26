"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Icon } from "@/components/ui/Icon";
import { WellnessToolChecklist } from "@/components/wellness/WellnessToolChecklist";
import {
  HabitFormModal,
  habitToFormValues,
  type HabitFormValues,
} from "@/components/habits/HabitFormModal";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { completionPercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

type WellnessItem = {
  id: string;
  title: string;
  icon: string;
  completed: boolean;
  streak: number;
  category: string;
};

export default function WellnessPage() {
  const { wellness, fetchWellness, toggleHabit, addHabit, updateHabit } =
    useAppStore();
  const { categories, loading: catLoading } = useCategories("wellness");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WellnessItem | null>(null);
  const [form, setForm] = useState<HabitFormValues>({
    ...habitToFormValues(),
    module: "wellness",
    category: "Wellness & Mindfulness",
    scheduledTime: "",
  });
  const [mood, setMood] = useState(4);

  useEffect(() => {
    fetchWellness().finally(() => setLoading(false));
  }, [fetchWellness]);

  function openCreate() {
    setEditing(null);
    setForm({
      ...habitToFormValues(),
      module: "wellness",
      category: categories[0]?.name ?? "Wellness & Mindfulness",
      scheduledTime: "",
    });
    setModalOpen(true);
  }

  async function handleToggle(id: string) {
    try {
      await toggleHabit(id);
    } catch {
      toast.error("Could not update");
    }
  }

  async function handleSave() {
    if (!form.title.trim()) return;
    try {
      if (editing) {
        await updateHabit(editing.id, {
          title: form.title.trim(),
          category: form.category,
          module: "wellness",
        });
        toast.success("Updated");
      } else {
        await addHabit({
          title: form.title.trim(),
          category: form.category || "Wellness & Mindfulness",
          module: "wellness",
          icon: "spa",
        });
        toast.success("Added");
      }
      setModalOpen(false);
      setEditing(null);
      await fetchWellness();
    } catch {
      toast.error("Failed to save");
    }
  }

  if (loading) return <LoadingSkeleton rows={4} />;
  if (!wellness) return null;

  const percent = completionPercent(wellness.completed, wellness.total);

  return (
    <>
      <PageContainer>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-display">Wellness</h2>
            <p className="text-subtitle">Calm mind, balanced day</p>
          </div>
          <button type="button" onClick={openCreate} className="btn-primary">
            + Add practice
          </button>
        </div>

        <div className="wellness-gradient rounded-2xl p-5 text-white shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
            Wellness momentum
          </p>
          <p className="mt-1 text-3xl font-bold">{wellness.momentum} day streak</p>
          <p className="text-sm text-white/85">Score {wellness.wellnessScore}%</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <UiCard>
            <p className="text-label mb-1">How do you feel?</p>
            <p className="mb-2 text-[11px] text-on-surface-variant">
              Tap the emoji that matches your mood right now.
            </p>
            <div className="flex justify-between gap-1">
              {["😔", "😐", "🙂", "😊", "🤩"].map((emoji, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setMood(i + 1)}
                  className={cn(
                    "flex h-10 flex-1 items-center justify-center rounded-xl text-lg transition-all",
                    mood === i + 1
                      ? "bg-tertiary-container ring-2 ring-tertiary"
                      : "bg-surface-container-low"
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </UiCard>
          <UiCard className="flex items-center justify-between">
            <div>
              <p className="text-label">Today</p>
              <p className="text-title">
                {wellness.completed}/{wellness.total}
              </p>
            </div>
            <div className="relative">
              <ProgressRing percent={percent} size={56} strokeWidth={4} />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-tertiary">
                {percent}%
              </span>
            </div>
          </UiCard>
        </div>

        <UiCard>
          <p className="text-label mb-1">Wellness tools</p>
          <p className="mb-3 text-[11px] text-on-surface-variant">
            Tap each card to mark done — suggestions show how to fill them in.
            No times needed.
          </p>
          <WellnessToolChecklist />
        </UiCard>

        {wellness.items.length === 0 ? (
          <div className="text-center">
            <EmptyState
              icon="spa"
              title="Start your calm routine"
              description="Add meditation, stretching, or mindfulness."
            />
            <button type="button" onClick={openCreate} className="btn-primary mt-4">
              + Add practice
            </button>
          </div>
        ) : (
          <UiCard>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="section-title">Practices</h3>
              <button
                type="button"
                onClick={openCreate}
                className="text-xs font-semibold text-primary"
              >
                + Add
              </button>
            </div>
            <p className="mb-3 text-[11px] text-on-surface-variant">
              Tap a card to mark complete — tick when done.
            </p>
            <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3">
              {wellness.items.map((item, i) => (
                <li key={item.id} className="relative">
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => handleToggle(item.id)}
                    className={cn(
                      "flex w-full flex-col items-center gap-2 rounded-xl border border-outline-variant/50 bg-surface-container-low p-3",
                      item.completed && "habit-complete-glow bg-tertiary-container/30"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        item.completed
                          ? "wellness-gradient text-white"
                          : "bg-white text-tertiary"
                      )}
                    >
                      <Icon
                        name={item.completed ? "check" : item.icon}
                        size={20}
                        className={item.completed ? "text-white" : undefined}
                      />
                    </div>
                    <span className="line-clamp-2 text-center text-xs font-semibold">
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full border-2",
                        item.completed
                          ? "border-tertiary bg-tertiary"
                          : "border-outline-variant bg-white"
                      )}
                    >
                      {item.completed && (
                        <Icon name="check" size={12} className="text-white" />
                      )}
                    </span>
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(item);
                      setForm({
                        title: item.title,
                        category: item.category,
                        scheduledTime: "",
                        module: "wellness",
                        priority: "medium",
                        reminderEnabled: false,
                      });
                      setModalOpen(true);
                    }}
                    className="absolute right-1 top-1 rounded-lg bg-white/90 p-1 shadow-sm"
                    aria-label="Edit"
                  >
                    <Icon name="edit" size={12} />
                  </button>
                </li>
              ))}
            </ul>
          </UiCard>
        )}
      </PageContainer>

      <HabitFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit practice" : "New practice"}
        values={form}
        onChange={setForm}
        categories={
          categories.length
            ? categories
            : [{ id: "1", name: "Wellness & Mindfulness" }]
        }
        catLoading={catLoading}
        onSubmit={handleSave}
        submitLabel={editing ? "Save" : "Add"}
        showScheduledTime={false}
        showModule={false}
        showReminder={false}
      />
    </>
  );
}
