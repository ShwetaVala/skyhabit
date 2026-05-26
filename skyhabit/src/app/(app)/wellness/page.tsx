"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Icon } from "@/components/ui/Icon";
import { Fab } from "@/components/ui/Fab";
import { Modal } from "@/components/ui/Modal";
import { CategorySelect } from "@/components/forms/CategorySelect";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { completionPercent } from "@/lib/utils";
import { HABIT_MODULES } from "@/lib/constants";

export default function WellnessPage() {
  const { wellness, fetchWellness, toggleHabit, addHabit } = useAppStore();
  const { categories, loading: catLoading } = useCategories("wellness");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Wellness & Mindfulness");

  useEffect(() => {
    fetchWellness().finally(() => setLoading(false));
  }, [fetchWellness]);

  useEffect(() => {
    if (categories.length && !category) {
      setCategory(categories[0].name);
    }
  }, [categories, category]);

  async function handleToggle(id: string) {
    try {
      await toggleHabit(id);
    } catch {
      toast.error("Could not update item");
    }
  }

  async function handleAdd() {
    if (!title.trim()) return;
    try {
      await addHabit({
        title: title.trim(),
        category: category || "Wellness & Mindfulness",
        module: "wellness",
        priority: "medium",
        icon: "spa",
      });
      toast.success("Wellness habit added!");
      setModalOpen(false);
      setTitle("");
      await fetchWellness();
    } catch {
      toast.error("Failed to add habit");
    }
  }

  if (loading) return <LoadingSkeleton rows={4} />;
  if (!wellness) return null;

  const percent = completionPercent(wellness.completed, wellness.total);

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="spiritual-gradient mb-6 rounded-2xl p-6 text-white"
      >
        <p className="text-xs font-bold uppercase tracking-widest opacity-80">
          Wellness momentum
        </p>
        <p className="mt-1 text-3xl font-bold">{wellness.momentum} day streak</p>
        <p className="mt-1 text-sm opacity-90">
          Score: {wellness.wellnessScore}%
        </p>
      </motion.section>

      <section className="glass-card mb-6 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-tertiary">Your wellness plan</h2>
            <p className="text-sm text-on-surface-variant">
              {wellness.completed} of {wellness.total} completed today
            </p>
          </div>
          <div className="relative shrink-0">
            <ProgressRing percent={percent} />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-tertiary">
              {wellness.completed}/{wellness.total || 0}
            </span>
          </div>
        </div>
      </section>

      {wellness.items.length === 0 ? (
        <EmptyState
          icon="spa"
          title="Build your wellness routine"
          description="Add meditation, mindfulness, fitness recovery, or any personal practice."
        />
      ) : (
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
          {wellness.items.map((item, i) => (
            <li key={item.id} className="m-0 p-0">
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => handleToggle(item.id)}
                className={`glass-card flex w-full flex-col items-center gap-2 rounded-2xl p-4 transition-all ${
                  item.completed
                    ? "ring-2 ring-tertiary bg-tertiary-container/30"
                    : "hover:bg-white/80"
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    item.completed
                      ? "spiritual-gradient text-white"
                      : "bg-surface-container"
                  }`}
                >
                  <Icon
                    name={item.completed ? "check" : item.icon}
                    className={item.completed ? "text-white" : "text-tertiary"}
                  />
                </div>
                <span className="line-clamp-2 text-center text-xs font-semibold leading-tight">
                  {item.title}
                </span>
                {item.streak > 0 && (
                  <span className="text-[10px] text-tertiary">
                    {item.streak}d streak
                  </span>
                )}
              </motion.button>
            </li>
          ))}
        </ul>
      )}

      <Fab variant="spiritual" label="ADD PRACTICE" onClick={() => setModalOpen(true)} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New wellness habit">
        <div className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Meditation, journaling, stretching"
            className="w-full rounded-xl bg-surface-container-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
            maxLength={120}
          />
          {!catLoading && (
            <CategorySelect
              categories={categories.length ? categories : [{ id: "1", name: "Wellness & Mindfulness" }]}
              value={category}
              onChange={setCategory}
            />
          )}
          <select
            value="wellness"
            disabled
            className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm opacity-70"
            aria-hidden
          >
            {HABIT_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-white"
          >
            Add practice
          </button>
        </div>
      </Modal>
    </>
  );
}
