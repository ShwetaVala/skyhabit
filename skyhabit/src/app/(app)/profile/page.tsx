"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { api, CategoryItem } from "@/lib/api-client";
import { useCategories } from "@/hooks/useCategories";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { StatCard } from "@/components/ui/StatCard";
import { Icon } from "@/components/ui/Icon";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Modal } from "@/components/ui/Modal";

function initials(name?: string) {
  if (!name?.trim()) return "S";
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ProfilePage() {
  const { user, fetchMe, logout } = useAppStore();
  const router = useRouter();
  const [name, setName] = useState("");
  const [notifications, setNotifications] = useState<
    { id: string; title: string; body: string; read: boolean }[]
  >([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const { categories, refresh: refreshCategories } = useCategories();
  const [catModal, setCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);

  useEffect(() => {
    Promise.all([
      fetchMe(),
      api.getNotifications().then((res) => {
        setNotifications(res.notifications);
        setUnread(res.unreadCount);
      }),
    ]).finally(() => setLoading(false));
  }, [fetchMe]);

  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  async function handleSave() {
    try {
      await api.updateUser({ name });
      toast.success("Profile updated");
      await fetchMe();
    } catch {
      toast.error("Update failed");
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  async function handleSaveCategory() {
    const catName = newCatName.trim();
    if (!catName) return;
    try {
      if (editingCat) {
        await api.updateCategory(editingCat.id, { name: catName });
        toast.success("Category renamed");
      } else {
        await api.createCategory({ name: catName, type: "all" });
        toast.success("Category created");
      }
      setCatModal(false);
      setNewCatName("");
      setEditingCat(null);
      refreshCategories();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  async function handleDeleteCategory(id: string) {
    try {
      await api.deleteCategory(id);
      toast.success("Category deleted");
      refreshCategories();
    } catch {
      toast.error("Could not delete");
    }
  }

  if (loading) return <LoadingSkeleton rows={3} />;

  return (
    <PageContainer>
      <div>
        <h2 className="text-display">Profile</h2>
        <p className="text-subtitle">Account & preferences</p>
      </div>

      <UiCard className="flex flex-col items-center text-center sm:flex-row sm:text-left">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl sky-gradient-bg text-2xl font-bold text-white shadow-md">
          {initials(user?.name)}
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-5 sm:flex-1">
          <p className="text-xl font-bold">{user?.name}</p>
          <p className="text-sm text-on-surface-variant">{user?.email}</p>
          <Link href="/pro" className="btn-primary mt-3 inline-flex text-xs">
            <Icon name="crown" size={14} className="text-white" />
            Upgrade to Pro
          </Link>
        </div>
      </UiCard>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Level" value={user?.level ?? 1} sub="current" icon="emoji_events" purple />
        <StatCard label="XP" value={user?.xp ?? 0} sub="total earned" icon="insights" />
        <StatCard label="Alerts" value={unread} sub="unread" icon="notifications" />
      </div>

      <UiCard>
        <h3 className="section-title mb-3">Account</h3>
        <label className="text-label mb-1 block">Display name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
        <button type="button" onClick={handleSave} className="btn-primary mt-3 w-full sm:w-auto">
          Save changes
        </button>
      </UiCard>

      <UiCard>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="section-title">Categories</h3>
          <button
            type="button"
            onClick={() => {
              setEditingCat(null);
              setNewCatName("");
              setCatModal(true);
            }}
            className="text-xs font-semibold text-primary"
          >
            + Add
          </button>
        </div>
        <ul className="divide-y divide-outline-variant/40">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2.5">
              <span className="text-sm font-medium">{c.name}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(c);
                    setNewCatName(c.name);
                    setCatModal(true);
                  }}
                  className="icon-btn !h-8 !w-8"
                  aria-label="Rename"
                >
                  <Icon name="edit" size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(c.id)}
                  className="icon-btn !h-8 !w-8 text-error"
                  aria-label="Delete"
                >
                  <Icon name="delete" size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </UiCard>

      <Modal
        open={catModal}
        onClose={() => setCatModal(false)}
        title={editingCat ? "Rename category" : "New category"}
      >
        <div className="space-y-3">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="input-field"
            maxLength={50}
          />
          <button type="button" onClick={handleSaveCategory} className="btn-primary w-full">
            {editingCat ? "Save" : "Create"}
          </button>
        </div>
      </Modal>

      <UiCard>
        <h3 className="section-title mb-3">Quick links</h3>
        <nav className="divide-y divide-outline-variant/40">
          {[
            { href: "/settings", icon: "settings", label: "Settings" },
            { href: "/analytics", icon: "leaderboard", label: "Stats" },
            { href: "/rewards", icon: "emoji_events", label: "Rewards" },
            { href: "/pro", icon: "crown", label: "Subscription" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 py-3 text-sm font-medium"
            >
              <Icon name={item.icon} size={18} className="text-primary" />
              {item.label}
              <Icon name="chevron_right" size={16} className="ml-auto text-on-surface-variant" />
            </Link>
          ))}
        </nav>
      </UiCard>

      {notifications.length > 0 && (
        <UiCard>
          <h3 className="section-title mb-3">Notifications</h3>
          <ul className="space-y-2">
            {notifications.slice(0, 5).map((n) => (
              <li
                key={n.id}
                className={`rounded-xl px-3 py-2 text-xs ${
                  !n.read ? "bg-primary-container/40 border-l-2 border-primary" : "bg-surface-container-low"
                }`}
              >
                <p className="font-semibold">{n.title}</p>
                <p className="text-on-surface-variant">{n.body}</p>
              </li>
            ))}
          </ul>
        </UiCard>
      )}

      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-error/25 py-3 text-sm font-semibold text-error hover:bg-error/5"
      >
        <Icon name="logout" size={18} />
        Sign out
      </button>
    </PageContainer>
  );
}
