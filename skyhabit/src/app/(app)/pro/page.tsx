"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { Icon } from "@/components/ui/Icon";

const features = [
  { icon: "bolt", title: "AI daily insights", desc: "Smart suggestions for your schedule" },
  { icon: "check_circle", title: "Unlimited habits", desc: "No caps on routines or categories" },
  { icon: "leaderboard", title: "Advanced analytics", desc: "Deep trends & exportable reports" },
  { icon: "cloud", title: "Cloud sync", desc: "All devices, always in sync" },
  { icon: "notifications", title: "Smart reminders", desc: "Context-aware nudges" },
  { icon: "palette", title: "Premium themes", desc: "Exclusive sky & calm palettes" },
  { icon: "devices", title: "Home screen widgets", desc: "iOS & Android widgets" },
  { icon: "spa", title: "Wellness+ pack", desc: "Meditation, mood & journal tools" },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    highlight: false,
    perks: ["Up to 12 habits", "Basic stats", "Weekly planner", "Wellness basics"],
  },
  {
    name: "Pro",
    price: "$6",
    period: "/month",
    highlight: true,
    perks: ["Everything in Free", "AI insights", "Unlimited habits", "Advanced analytics", "Cloud sync", "Premium themes"],
  },
];

export default function ProPage() {
  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="pro-gradient-bg rounded-2xl p-6 text-center text-white shadow-lg"
      >
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
          <Icon name="crown" size={28} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold">SkyHabit Pro</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/90">
          Your intelligent life companion — AI-powered planning, unlimited habits,
          and premium wellness tools.
        </p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((plan) => (
          <UiCard
            key={plan.name}
            className={
              plan.highlight
                ? "ring-2 ring-primary shadow-md"
                : ""
            }
          >
            <p className="text-label">{plan.name}</p>
            <p className="mt-1 text-3xl font-bold">
              {plan.price}
              <span className="text-base font-normal text-on-surface-variant">
                {plan.period}
              </span>
            </p>
            <ul className="mt-4 space-y-2">
              {plan.perks.map((p) => (
                <li key={p} className="flex items-center gap-2 text-sm">
                  <Icon name="check" size={16} className="text-success" />
                  {p}
                </li>
              ))}
            </ul>
            {plan.highlight ? (
              <button type="button" className="btn-primary mt-5 w-full">
                Start 7-day free trial
              </button>
            ) : (
              <p className="mt-5 text-center text-xs text-on-surface-variant">
                Current plan
              </p>
            )}
          </UiCard>
        ))}
      </div>

      <UiCard>
        <h2 className="section-title mb-4">Everything in Pro</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {features.map((f) => (
            <div
              key={f.title}
              className="flex gap-3 rounded-xl bg-surface-container-low p-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
                <Icon name={f.icon} size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">{f.title}</p>
                <p className="text-xs text-on-surface-variant">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </UiCard>

      <p className="text-center text-xs text-on-surface-variant">
        <Link href="/dashboard" className="text-primary font-semibold">
          ← Back to dashboard
        </Link>
      </p>
    </PageContainer>
  );
}
