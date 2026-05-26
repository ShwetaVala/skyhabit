"use client";

import { useState } from "react";
import Link from "next/link";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { SettingsToggle } from "@/components/design/SettingsToggle";
import { Icon } from "@/components/ui/Icon";

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [push, setPush] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [habitReminders, setHabitReminders] = useState(true);
  const [mealReminders, setMealReminders] = useState(true);
  const [wakeReminder, setWakeReminder] = useState(true);
  const [analytics, setAnalytics] = useState(true);

  return (
    <PageContainer>
      <div>
        <h2 className="text-display">Settings</h2>
        <p className="text-subtitle">Manage your SkyHabit experience</p>
      </div>

      <UiCard>
        <h3 className="section-title mb-3">Appearance</h3>
        <SettingsToggle
          label="Dark mode"
          description="Easier on the eyes at night"
          checked={darkMode}
          onChange={setDarkMode}
        />
        <Link
          href="/pro"
          className="mt-2 flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <Icon name="palette" size={16} />
          Pro themes & widgets
        </Link>
      </UiCard>

      <UiCard>
        <h3 className="section-title mb-3">Notifications</h3>
        <SettingsToggle
          label="Push notifications"
          checked={push}
          onChange={setPush}
        />
        <SettingsToggle
          label="Email digest"
          description="Weekly summary"
          checked={emailDigest}
          onChange={setEmailDigest}
        />
        <SettingsToggle
          label="Habit reminders"
          checked={habitReminders}
          onChange={setHabitReminders}
        />
        <SettingsToggle
          label="Meal reminders"
          checked={mealReminders}
          onChange={setMealReminders}
        />
        <SettingsToggle
          label="Wake-up alarm"
          checked={wakeReminder}
          onChange={setWakeReminder}
        />
      </UiCard>

      <UiCard>
        <h3 className="section-title mb-3">Privacy & data</h3>
        <SettingsToggle
          label="Usage analytics"
          description="Help improve SkyHabit"
          checked={analytics}
          onChange={setAnalytics}
        />
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">
          <Icon name="shield" size={18} className="shrink-0 text-primary" />
          Your data is stored securely and never sold to third parties.
        </div>
      </UiCard>

      <UiCard>
        <h3 className="section-title mb-3">Integrations</h3>
        {["Google Calendar", "Apple Health", "Notion"].map((name) => (
          <div
            key={name}
            className="flex items-center justify-between border-b border-outline-variant/40 py-3 last:border-0"
          >
            <span className="text-sm font-medium">{name}</span>
            <button type="button" className="btn-ghost !py-1.5 !text-xs">
              Connect
            </button>
          </div>
        ))}
      </UiCard>

      <UiCard>
        <h3 className="section-title mb-3">Account</h3>
        <Link
          href="/profile"
          className="flex items-center justify-between py-2 text-sm font-medium"
        >
          Profile & categories
          <Icon name="chevron_right" size={16} />
        </Link>
        <Link
          href="/pro"
          className="flex items-center justify-between py-2 text-sm font-medium text-primary"
        >
          Subscription
          <Icon name="chevron_right" size={16} />
        </Link>
      </UiCard>
    </PageContainer>
  );
}
