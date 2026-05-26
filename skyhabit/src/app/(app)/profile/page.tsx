"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { api, CategoryItem } from "@/lib/api-client";
import { useCategories } from "@/hooks/useCategories";
import { Icon } from "@/components/ui/Icon";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Modal } from "@/components/ui/Modal";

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
    const name = newCatName.trim();
    if (!name) return;
    try {
      if (editingCat) {
        await api.updateCategory(editingCat.id, { name });
        toast.success("Category renamed");
      } else {
        await api.createCategory({ name, type: "all" });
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
      toast.error("Could not delete category");
    }
  }

  if (loading) return <LoadingSkeleton rows={3} />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-primary">Profile</h2>

      <section className="glass-card flex flex-col items-center rounded-2xl p-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-container text-3xl font-bold text-primary">
          {user?.name?.[0]?.toUpperCase() ?? "S"}
        </div>
        <p className="mt-3 font-bold">{user?.email}</p>
        <div className="mt-2 flex gap-2">
          <span className="rounded-full bg-primary-container/50 px-3 py-1 text-xs font-bold text-primary">
            Level {user?.level}
          </span>
          <span className="rounded-full bg-secondary-container/50 px-3 py-1 text-xs font-bold text-secondary">
            {user?.xp} XP
          </span>
        </div>
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Display Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl bg-surface-container-low px-4 py-3 outline-none"
          />
        </div>
        <button
          onClick={handleSave}
          className="w-full rounded-xl bg-primary py-3 font-semibold text-white"
        >
          Save Changes
        </button>
      </section>

      <section className="glass-card rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-primary">Categories</h3>
          <button
            type="button"
            onClick={() => {
              setEditingCat(null);
              setNewCatName("");
              setCatModal(true);
            }}
            className="text-sm font-semibold text-primary"
          >
            + Add
          </button>
        </div>
        <ul className="m-0 list-none space-y-2 p-0">
          {categories.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between rounded-xl bg-surface-container-low/80 px-3 py-2"
            >
              <span className="truncate text-sm font-medium">{c.name}</span>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  aria-label={`Rename ${c.name}`}
                  onClick={() => {
                    setEditingCat(c);
                    setNewCatName(c.name);
                    setCatModal(true);
                  }}
                  className="text-primary"
                >
                  <Icon name="edit" className="text-lg" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.name}`}
                  onClick={() => handleDeleteCategory(c.id)}
                  className="text-error"
                >
                  <Icon name="delete" className="text-lg" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Modal
        open={catModal}
        onClose={() => setCatModal(false)}
        title={editingCat ? "Rename category" : "New category"}
      >
        <div className="space-y-4">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Category name"
            className="w-full rounded-xl bg-surface-container-low px-4 py-3 outline-none"
            maxLength={50}
          />
          <button
            type="button"
            onClick={handleSaveCategory}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-white"
          >
            {editingCat ? "Save" : "Create"}
          </button>
        </div>
      </Modal>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-primary">Notifications</h3>
          {unread > 0 && (
            <span className="rounded-full bg-error px-2 py-0.5 text-xs text-white">
              {unread}
            </span>
          )}
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-on-surface-variant">No notifications yet</p>
        ) : (
          <div className="space-y-2">
            {notifications.slice(0, 5).map((n) => (
              <div
                key={n.id}
                className={`glass-card rounded-xl p-3 ${!n.read ? "border-l-4 border-primary" : ""}`}
              >
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-on-surface-variant">{n.body}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <nav className="glass-card space-y-1 rounded-2xl p-2">
        {[
          { href: "/rewards", icon: "emoji_events", label: "Rewards" },
          { href: "/analytics", icon: "leaderboard", label: "Analytics" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-white/50"
          >
            <Icon name={item.icon} className="text-primary" />
            <span className="font-medium">{item.label}</span>
            <Icon name="chevron_right" className="ml-auto" />
          </Link>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-error/30 py-3 text-error"
      >
        <Icon name="logout" />
        Sign Out
      </button>
    </div>
  );
}
