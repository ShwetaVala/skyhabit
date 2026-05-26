"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Icon } from "@/components/ui/Icon";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { signup, loading } = useAppStore();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await signup(name, email, password);
      toast.success("Welcome! Let's set up your day.");
      window.location.assign("/onboarding");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Signup failed");
    }
  }

  return (
    <div className="glass-card-elevated w-full rounded-2xl p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl sky-gradient-bg text-white">
          <Icon name="auto_awesome" size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-title sky-gradient-text">Join SkyHabit</h1>
          <p className="text-xs text-on-surface-variant">Start your calm routine</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-label mb-1 block">Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="text-label mb-1 block">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label className="text-label mb-1 block">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="Min 8 characters"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-on-surface-variant">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Sign in
        </Link>
      </p>
    </div>
  );
}
