"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export type WellnessToolDef = {
  id: string;
  icon: string;
  label: string;
  suggestion: string;
};

const STORAGE_KEY = "skyhabit-wellness-tools";

export const DEFAULT_WELLNESS_TOOLS: WellnessToolDef[] = [
  {
    id: "meditation",
    icon: "self_improvement",
    label: "Meditation",
    suggestion: "Sit quietly for 5 minutes and focus on your breath.",
  },
  {
    id: "water",
    icon: "water_drop",
    label: "Water",
    suggestion: "Drink one glass now — aim for 8 glasses across the day.",
  },
  {
    id: "breathing",
    icon: "air",
    label: "Breathing",
    suggestion: "Try 4-7-8: inhale 4s, hold 7s, exhale 8s (3 rounds).",
  },
  {
    id: "journal",
    icon: "menu_book",
    label: "Journal",
    suggestion: "Write one line: what went well today?",
  },
];

function loadChecks(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function WellnessToolChecklist({
  tools = DEFAULT_WELLNESS_TOOLS,
}: {
  tools?: WellnessToolDef[];
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setChecked(loadChecks());
  }, []);

  function toggle(id: string) {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {tools.map((tool, i) => {
        const done = checked[tool.id];
        return (
          <motion.button
            key={tool.id}
            type="button"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => toggle(tool.id)}
            className={cn(
              "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all",
              done
                ? "border-tertiary/40 bg-tertiary-container/25"
                : "border-outline-variant/50 bg-surface-container-low hover:border-tertiary/30"
            )}
          >
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                done ? "wellness-gradient text-white" : "bg-white text-tertiary"
              )}
            >
              {done ? (
                <Icon name="check" size={20} className="text-white" />
              ) : (
                <Icon name={tool.icon} size={20} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-on-surface">{tool.label}</p>
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                    done
                      ? "border-tertiary bg-tertiary text-white"
                      : "border-outline-variant bg-white"
                  )}
                  aria-hidden
                >
                  {done && <Icon name="check" size={14} className="text-white" />}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-on-surface-variant">
                {done ? "Done for today — nice work." : tool.suggestion}
              </p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
