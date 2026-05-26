"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  api,
  AuthUser,
  HabitItem,
  TaskItem,
  DashboardData,
  WellnessData,
} from "@/lib/api-client";
import { isWellnessModule } from "@/lib/constants";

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

  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  fetchHabits: (params?: { module?: string; category?: string }) => Promise<void>;
  fetchTasks: (date?: string) => Promise<void>;
  fetchDashboard: () => Promise<void>;
  fetchWellness: () => Promise<void>;
  toggleHabit: (id: string) => Promise<void>;
  toggleTask: (id: string, completed: boolean) => Promise<void>;
  addHabit: (data: Partial<HabitItem>) => Promise<void>;
  addTask: (data: Partial<TaskItem>) => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      habits: [],
      tasks: [],
      dashboard: null,
      wellness: null,
      loading: false,
      categoryFilter: "all",

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setCategoryFilter: (categoryFilter) => set({ categoryFilter }),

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
        await api.logout();
        set({
          user: null,
          token: null,
          habits: [],
          tasks: [],
          dashboard: null,
          wellness: null,
        });
      },

      fetchMe: async () => {
        try {
          const { user } = await api.me();
          set({ user });
        } catch {
          set({ user: null, token: null });
        }
      },

      fetchHabits: async (params) => {
        const filter = get().categoryFilter;
        const { habits } = await api.getHabits({
          ...params,
          category: filter !== "all" ? filter : undefined,
        });
        set({
          habits: habits.filter((h) => !isWellnessModule(h.module)),
        });
      },

      fetchTasks: async (date) => {
        const { tasks } = await api.getTasks({ date });
        set({ tasks });
      },

      fetchDashboard: async () => {
        const dashboard = await api.getDashboard();
        set({ dashboard, user: dashboard.user });
      },

      fetchWellness: async () => {
        const wellness = await api.getWellness();
        set({ wellness });
      },

      toggleHabit: async (id) => {
        await api.updateHabit(id, { toggleComplete: true });
        await Promise.all([
          get().fetchHabits(),
          get().fetchDashboard(),
          get().fetchWellness(),
        ]);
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
