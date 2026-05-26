"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  api,
  ApiError,
  AuthUser,
  HabitItem,
  TaskItem,
  DashboardData,
  WellnessData,
} from "@/lib/api-client";
import { isWellnessModule } from "@/lib/constants";

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

const togglingHabits = new Set<string>();

interface AppState {
  user: AuthUser | null;
  token: string | null;
  habits: HabitItem[];
  tasks: TaskItem[];
  dashboard: DashboardData | null;
  wellness: WellnessData | null;
  loading: boolean;
  categoryFilter: string;

  setUser: (user: AuthUser | null) => void;
  setToken: (token: string | null) => void;
  setCategoryFilter: (cat: string) => void;
  clearSession: () => void;

  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  fetchHabits: (params?: { module?: string; category?: string }) => Promise<void>;
  fetchTasks: (date?: string) => Promise<void>;
  fetchDashboard: () => Promise<void>;
  fetchWellness: () => Promise<void>;
  toggleHabit: (id: string) => Promise<void>;
  updateHabit: (
    id: string,
    data: Partial<HabitItem> & { scheduledTime?: string | null }
  ) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleTask: (id: string, completed: boolean) => Promise<void>;
  updateTask: (id: string, data: Partial<TaskItem>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addHabit: (data: Partial<HabitItem>) => Promise<void>;
  addTask: (data: Partial<TaskItem>) => Promise<void>;
}

const emptySession = {
  user: null,
  token: null,
  habits: [] as HabitItem[],
  tasks: [] as TaskItem[],
  dashboard: null as DashboardData | null,
  wellness: null as WellnessData | null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...emptySession,
      loading: false,
      categoryFilter: "all",

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setCategoryFilter: (categoryFilter) => set({ categoryFilter }),

      clearSession: () => set({ ...emptySession }),

      login: async (email, password) => {
        set({ loading: true });
        try {
          const { user, token } = await api.login({ email, password });
          set({ user, token });
        } finally {
          set({ loading: false });
        }
      },

      signup: async (name, email, password) => {
        set({ loading: true });
        try {
          const { user, token } = await api.signup({ name, email, password });
          set({ user, token });
        } finally {
          set({ loading: false });
        }
      },

      logout: async () => {
        try {
          await api.logout();
        } catch {
          // Cookie may already be cleared
        }
        get().clearSession();
      },

      fetchMe: async () => {
        try {
          const { user } = await api.me();
          set({ user });
        } catch (error) {
          if (isUnauthorized(error)) {
            get().clearSession();
          }
        }
      },

      fetchHabits: async (params) => {
        try {
          const filter = get().categoryFilter;
          const { habits } = await api.getHabits({
            ...params,
            category: filter !== "all" ? filter : undefined,
          });
          set({
            habits: habits.filter((h) => !isWellnessModule(h.module)),
          });
        } catch (error) {
          if (isUnauthorized(error)) get().clearSession();
          else throw error;
        }
      },

      fetchTasks: async (date) => {
        try {
          const { tasks } = await api.getTasks({ date });
          set({ tasks });
        } catch (error) {
          if (isUnauthorized(error)) get().clearSession();
          else throw error;
        }
      },

      fetchDashboard: async () => {
        try {
          const dashboard = await api.getDashboard();
          set({ dashboard, user: dashboard.user });
        } catch (error) {
          if (isUnauthorized(error)) get().clearSession();
          else throw error;
        }
      },

      fetchWellness: async () => {
        try {
          const wellness = await api.getWellness();
          set({ wellness });
        } catch (error) {
          if (isUnauthorized(error)) get().clearSession();
          else throw error;
        }
      },

      toggleHabit: async (id) => {
        if (togglingHabits.has(id)) return;
        togglingHabits.add(id);

        const prevHabits = get().habits;
        const prevWellness = get().wellness;

        set({
          habits: prevHabits.map((h) =>
            h.id === id ? { ...h, completed: !h.completed } : h
          ),
          wellness: prevWellness
            ? {
                ...prevWellness,
                items: prevWellness.items.map((h) =>
                  h.id === id ? { ...h, completed: !h.completed } : h
                ),
              }
            : null,
        });

        try {
          await api.updateHabit(id, { toggleComplete: true });
          await Promise.all([
            get().fetchHabits(),
            get().fetchDashboard(),
            get().fetchWellness(),
          ]);
        } catch (error) {
          set({ habits: prevHabits, wellness: prevWellness });
          if (isUnauthorized(error)) get().clearSession();
          else throw error;
        } finally {
          togglingHabits.delete(id);
        }
      },

      updateHabit: async (id, data) => {
        await api.updateHabit(id, data);
        await Promise.all([
          get().fetchHabits(),
          get().fetchDashboard(),
          get().fetchWellness(),
        ]);
      },

      deleteHabit: async (id) => {
        await api.deleteHabit(id);
        const prevWellness = get().wellness;
        if (prevWellness) {
          const items = prevWellness.items.filter((i) => i.id !== id);
          set({
            habits: get().habits.filter((h) => h.id !== id),
            wellness: {
              ...prevWellness,
              items,
              total: items.length,
              completed: items.filter((i) => i.completed).length,
            },
          });
        } else {
          set({ habits: get().habits.filter((h) => h.id !== id) });
        }
        await Promise.all([get().fetchDashboard(), get().fetchWellness()]);
      },

      toggleTask: async (id, completed) => {
        await api.updateTask(id, { completed });
        const task = get().tasks.find((t) => t.id === id);
        const date = task?.date;
        await Promise.all([
          get().fetchTasks(date),
          get().fetchDashboard(),
        ]);
      },

      updateTask: async (id, data) => {
        await api.updateTask(id, data);
        const task = get().tasks.find((t) => t.id === id);
        const date =
          typeof data.date === "string"
            ? data.date
            : task?.date;
        set({
          tasks: get().tasks.map((t) =>
            t.id === id ? { ...t, ...data } : t
          ),
        });
        await Promise.all([
          date ? get().fetchTasks(date) : Promise.resolve(),
          get().fetchDashboard(),
        ]);
      },

      deleteTask: async (id) => {
        const task = get().tasks.find((t) => t.id === id);
        const date = task?.date;
        await api.deleteTask(id);
        set({ tasks: get().tasks.filter((t) => t.id !== id) });
        await get().fetchDashboard();
        if (date) await get().fetchTasks(date);
      },

      addHabit: async (data) => {
        await api.createHabit(data);
        await get().fetchHabits();
        if (data.module && isWellnessModule(data.module)) {
          await get().fetchWellness();
        }
      },

      addTask: async (data) => {
        await api.createTask(data);
        await get().fetchTasks(data.date);
      },
    }),
    {
      name: "skyhabit-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);
