"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { api } from "@/lib/api-client";
import { Icon } from "@/components/ui/Icon";

const steps = ["Welcome", "Schedule", "Goals", "Ready"];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [prefs, setPrefs] = useState({
    wakeTime: "06:00",
    sleepTime: "22:00",
    studyGoals: true,
    workoutGoals: true,
    meditationGoals: true,
    workSchedule: true,
    mealSchedule: true,
  });

  async function finish() {
    setLoading(true);
    try {
      await api.completeOnboarding(prefs);
      toast.success("Your personalized day is ready!");
      window.location.assign("/dashboard");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card-elevated w-full max-w-md rounded-2xl p-6 sm:p-7">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-label">Step {step + 1} of {steps.length}</span>
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 w-5 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-surface-container"
              }`}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="s0"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="space-y-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl sky-gradient-bg">
              <Icon name="auto_awesome" size={24} className="text-white" />
            </div>
            <h1 className="text-display sky-gradient-text">Build your day</h1>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              We&apos;ll create a smart routine with habits, meals, and focus blocks
              — all editable by you.
            </p>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="s1"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="space-y-3"
          >
            <h2 className="text-title">Your schedule</h2>
            <label className="block">
              <span className="text-label mb-1 block">Wake up</span>
              <input
                type="time"
                value={prefs.wakeTime}
                onChange={(e) =>
                  setPrefs({ ...prefs, wakeTime: e.target.value })
                }
                className="input-field"
              />
            </label>
            <label className="block">
              <span className="text-label mb-1 block">Sleep</span>
              <input
                type="time"
                value={prefs.sleepTime}
                onChange={(e) =>
                  setPrefs({ ...prefs, sleepTime: e.target.value })
                }
                className="input-field"
              />
            </label>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="s2"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="space-y-2"
          >
            <h2 className="text-title">Your goals</h2>
            {[
              { key: "studyGoals", label: "Study & learning", icon: "school" },
              { key: "workoutGoals", label: "Workout", icon: "fitness_center" },
              { key: "meditationGoals", label: "Meditation", icon: "self_improvement" },
              { key: "workSchedule", label: "Work blocks", icon: "work" },
              { key: "mealSchedule", label: "Meals", icon: "restaurant" },
            ].map((item) => {
              const on = prefs[item.key as keyof typeof prefs];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    setPrefs({
                      ...prefs,
                      [item.key]: !on,
                    })
                  }
                  className={`surface-card flex w-full items-center gap-3 p-3 text-left transition-all ${
                    on ? "ring-2 ring-primary/30" : ""
                  }`}
                >
                  <Icon name={item.icon} size={20} className="text-primary" />
                  <span className="flex-1 text-sm font-semibold">{item.label}</span>
                  {on && (
                    <Icon name="check_circle" size={18} className="text-primary" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="s3"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="space-y-3 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <Icon name="celebration" size={28} className="text-emerald-600" />
            </div>
            <h2 className="text-title">You&apos;re all set!</h2>
            <p className="text-sm text-on-surface-variant">
              We&apos;ll generate your timeline. Edit anything later in Habits.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 flex gap-2">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="flex-1 rounded-xl border border-outline-variant py-2.5 text-sm font-semibold"
          >
            Back
          </button>
        )}
        <button
          type="button"
          disabled={loading}
          onClick={() => (step < 3 ? setStep(step + 1) : finish())}
          className="btn-primary flex-1"
        >
          {loading ? "Creating..." : step < 3 ? "Continue" : "Start my day"}
        </button>
      </div>
    </div>
  );
}
