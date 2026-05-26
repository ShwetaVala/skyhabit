"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { HabitItem } from "@/lib/api-client";
import { cn } from "@/lib/utils";

function formatTime(time?: string) {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

export function HabitCard({
  habit,
  onToggle,
  onEdit,
  onDelete,
  compact = false,
}: {
  habit: HabitItem;
  onToggle: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  compact?: boolean;
}) {
  const checkboxId = `habit-${habit.id}`;
  const timeLabel = formatTime(habit.scheduledTime);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  const showMenu = onEdit || onDelete;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "surface-card flex items-center gap-2 transition-shadow sm:gap-3",
        compact ? "p-2.5" : "p-3",
        habit.completed && "habit-complete-glow"
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl bg-primary-container/50 text-primary",
          compact ? "h-9 w-9" : "h-10 w-10"
        )}
      >
        <Icon name={habit.icon || "check_circle"} size={compact ? 18 : 20} />
      </div>

      <div className="min-w-0 flex-1">
        <h3
          id={checkboxId}
          className={cn(
            "truncate font-semibold text-on-surface",
            compact ? "text-sm" : "text-[0.9375rem]",
            habit.completed && "text-on-surface-variant line-through"
          )}
        >
          {habit.title}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          {timeLabel && (
            <span className="chip bg-primary/10 text-primary">
              <Icon name="schedule" size={11} />
              {timeLabel}
            </span>
          )}
          <span className="chip bg-surface-container text-on-surface-variant">
            {habit.category}
          </span>
          {habit.streak > 0 && (
            <span className="chip bg-amber-500/10 text-amber-700">
              <Icon name="local_fire_department" size={11} />
              {habit.streak}d
            </span>
          )}
        </div>
      </div>

      {showMenu && (
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
            aria-label="Habit options"
            aria-expanded={menuOpen}
          >
            <Icon name="more_vert" size={18} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full z-20 mt-1 min-w-[8.5rem] overflow-hidden rounded-xl border border-outline-variant/50 bg-white py-1 shadow-lg">
              {onEdit && (
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface-container-low"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                >
                  <Icon name="edit" size={16} className="text-primary" />
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-error hover:bg-error/5"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                >
                  <Icon name="delete" size={16} />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-labelledby={checkboxId}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full border-2 transition-all",
          compact ? "h-9 w-9" : "h-10 w-10",
          habit.completed
            ? "border-primary bg-primary text-white shadow-sm"
            : "border-outline-variant bg-white hover:border-primary"
        )}
      >
        {habit.completed && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 480, damping: 24 }}
          >
            <Icon name="check" size={18} className="text-white" />
          </motion.span>
        )}
      </button>
    </motion.article>
  );
}
