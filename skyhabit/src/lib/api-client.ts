type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
  });

  const json: ApiResponse<T> = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.error ?? "Request failed");
  }

  return json.data as T;
}

export const api = {
  signup: (body: { name: string; email: string; password: string }) =>
    request<{ user: AuthUser; token: string }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ user: AuthUser; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  logout: () =>
    request<{ message: string }>("/api/auth/logout", { method: "POST" }),

  me: () => request<{ user: AuthUser }>("/api/auth/me"),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  getCategories: (type?: string) => {
    const q = type ? `?type=${type}` : "";
    return request<{ categories: CategoryItem[] }>(`/api/categories${q}`);
  },

  createCategory: (body: Partial<CategoryItem>) =>
    request<{ category: CategoryItem }>("/api/categories", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateCategory: (id: string, body: Partial<CategoryItem>) =>
    request<{ category: CategoryItem }>(`/api/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteCategory: (id: string) =>
    request<{ message: string }>(`/api/categories/${id}`, {
      method: "DELETE",
    }),

  getHabits: (params?: { module?: string; category?: string; date?: string }) => {
    const q = new URLSearchParams();
    if (params?.module) q.set("module", params.module);
    if (params?.category) q.set("category", params.category);
    if (params?.date) q.set("date", params.date);
    return request<{ habits: HabitItem[]; date: string }>(
      `/api/habits?${q.toString()}`
    );
  },

  createHabit: (body: Partial<HabitItem>) =>
    request<{ habit: HabitItem }>("/api/habits", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateHabit: (id: string, body: Record<string, unknown>) =>
    request<unknown>(`/api/habits/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteHabit: (id: string) =>
    request<{ message: string }>(`/api/habits/${id}`, { method: "DELETE" }),

  getTasks: (params?: { date?: string; module?: string }) => {
    const q = new URLSearchParams();
    if (params?.date) q.set("date", params.date);
    if (params?.module) q.set("module", params.module);
    return request<{ tasks: TaskItem[]; date: string }>(
      `/api/tasks?${q.toString()}`
    );
  },

  createTask: (body: Partial<TaskItem>) =>
    request<{ task: TaskItem }>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateTask: (id: string, body: Record<string, unknown>) =>
    request<{ task: TaskItem }>(`/api/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteTask: (id: string) =>
    request<{ message: string }>(`/api/tasks/${id}`, { method: "DELETE" }),

  getDashboard: () => request<DashboardData>("/api/dashboard"),

  getAnalytics: () => request<AnalyticsData>("/api/analytics"),

  getWellness: (date?: string) =>
    request<WellnessData>(`/api/wellness${date ? `?date=${date}` : ""}`),

  getRewards: () => request<RewardsData>("/api/rewards"),

  getNotifications: () =>
    request<{ notifications: NotificationItem[]; unreadCount: number }>(
      "/api/notifications"
    ),

  updateUser: (body: { name?: string; avatar?: string; timezone?: string }) =>
    request<{ user: AuthUser }>("/api/user", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  timezone: string;
  xp: number;
  level: number;
};

export type CategoryItem = {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  type?: string;
  order?: number;
};

export type HabitItem = {
  id: string;
  title: string;
  category: string;
  priority: string;
  module: string;
  icon?: string;
  streak: number;
  longestStreak: number;
  completed?: boolean;
  notes?: string;
  repeatType?: string;
};

export type TaskItem = {
  id: string;
  title: string;
  category: string;
  priority: string;
  completed: boolean;
  date: string;
  module: string;
  order: number;
  dueDate?: string;
  repeatType?: string;
};

export type DashboardData = {
  todayCompletion: number;
  wellnessCompletion: number;
  habitsCompleted: number;
  habitsTotal: number;
  tasksCompleted: number;
  tasksTotal: number;
  focusHabit: { id: string; title: string; category: string } | null;
  weekData: { date: string; label: string; percent: number }[];
  user: AuthUser;
  quote: string;
  xpProgress: number;
  xpToNextLevel: number;
};

export type AnalyticsData = {
  weekData: { date: string; label: string; percent: number }[];
  heatmap: { date: string; count: number }[];
  streaks: { itemId: string; current: number; longest: number }[];
  categoryBreakdown: Record<string, number>;
  totalCompletions: number;
  insights: string[];
  user: AuthUser;
};

export type WellnessData = {
  items: {
    id: string;
    title: string;
    icon: string;
    completed: boolean;
    streak: number;
    category: string;
  }[];
  completed: number;
  total: number;
  wellnessScore: number;
  momentum: number;
};

export type RewardsData = {
  rewards: {
    id: string;
    badgeId: string;
    title: string;
    description: string;
    icon: string;
    earnedAt: string;
  }[];
  achievements: {
    id: string;
    achievementId: string;
    title: string;
    description: string;
    progress: number;
    target: number;
    unlocked: boolean;
  }[];
  level: number;
  xp: number;
};

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  createdAt: string;
};
