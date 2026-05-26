import { z } from "zod";
import { HABIT_MODULES, PRIORITIES, REPEAT_TYPES } from "./constants";

export const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  timezone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().max(20).optional(),
  icon: z.string().max(50).optional(),
  type: z.enum(["habit", "task", "wellness", "all"]).default("all"),
});

export const onboardingSchema = z.object({
  wakeTime: z.string().regex(/^\d{2}:\d{2}$/),
  sleepTime: z.string().regex(/^\d{2}:\d{2}$/),
  studyGoals: z.boolean().default(false),
  workoutGoals: z.boolean().default(false),
  meditationGoals: z.boolean().default(false),
  workSchedule: z.boolean().default(false),
  mealSchedule: z.boolean().default(true),
});

export const habitSchema = z.object({
  title: z.string().min(1).max(120),
  category: z.string().min(1).max(50),
  priority: z.enum(PRIORITIES).default("medium"),
  repeatType: z.enum(REPEAT_TYPES).default("daily"),
  scheduledTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  reminderEnabled: z.boolean().optional(),
  notes: z.string().max(500).optional(),
  module: z.enum(HABIT_MODULES).default("general"),
  icon: z.string().max(50).optional(),
  order: z.number().int().min(0).optional(),
});

export const taskSchema = z.object({
  title: z.string().min(1).max(120),
  category: z.string().min(1).max(50),
  priority: z.enum(PRIORITIES).default("medium"),
  dueDate: z
    .union([
      z.string().regex(/^\d{2}:\d{2}$/),
      z.string().max(50),
    ])
    .optional(),
  date: z.string().optional(),
  notes: z.string().max(500).optional(),
  module: z.string().max(30).default("planner"),
  repeatType: z.enum(REPEAT_TYPES).optional(),
  order: z.number().optional(),
});

export const notificationSchema = z.object({
  title: z.string().min(1).max(120),
  body: z.string().max(500),
  type: z.enum([
    "habit",
    "wellness",
    "study",
    "work",
    "task",
    "reward",
    "general",
  ]),
  scheduledFor: z.string().optional(),
});
