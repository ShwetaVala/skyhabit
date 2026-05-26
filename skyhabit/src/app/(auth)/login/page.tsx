"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Icon } from "@/components/ui/Icon";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading, clearSession } = useAppStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("session") === "expired") {
      clearSession();
      toast.error("Session expired. Please sign in again.");
      router.replace("/login");
    }
  }, [searchParams, clearSession, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success("Welcome back!");
      const { user } = useAppStore.getState();
      const dest = user?.onboardingCompleted ? "/dashboard" : "/onboarding";
      window.location.assign(dest);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    }
  }

  return (
    <div className="glass-card-elevated w-full rounded-2xl p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl sky-gradient-bg text-white">
          <Icon name="auto_awesome" size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-title sky-gradient-text">SkyHabit</h1>
          <p className="text-xs text-on-surface-variant">Sign in to continue</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-label mb-1 block">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="text-label mb-1 block">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="••••••••"
          />
        </div>
        <div className="text-right">
          <Link href="/forgot-password" className="text-xs font-semibold text-primary">
            Forgot password?
          </Link>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-on-surface-variant">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-primary">
          Create account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="glass-card-elevated rounded-2xl p-8 text-center text-sm">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
