"use client";

import { useActionState } from "react";
import { signup } from "@/app/actions/auth";
import { ThemeToggle } from "@/shared/components/theme-toggle";
import type { AuthFormState } from "@/server/user/user.schema";

export function SignupPage() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    signup,
    undefined,
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-warm-100 via-cream-50 to-brand-50 dark:from-espresso-950 dark:via-espresso-900 dark:to-warm-950 relative overflow-hidden transition-colors duration-300">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-300/30 dark:bg-brand-700/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-cream-300/25 dark:bg-cream-800/15 rounded-full blur-3xl pointer-events-none" />

      {/* Theme toggle */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <span className="text-4xl">☕</span>
          <p className="mt-2 text-brand-600 dark:text-brand-400 text-xs font-semibold tracking-[0.2em] uppercase">
            Hoffee
          </p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-xl shadow-warm-300/30 dark:shadow-espresso-950/50">
          {/* Header */}
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-semibold text-foreground">
              Create your account
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Already have an account?{" "}
              <a
                href="/login"
                className="text-accent hover:text-brand-500 dark:hover:text-brand-300 transition-colors font-medium"
              >
                Sign in
              </a>
            </p>
          </div>

          {/* Global error */}
          {state?.message && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/30 text-red-600 dark:text-red-400 text-sm">
              {state.message}
            </div>
          )}

          <form action={action} className="space-y-5">
            {/* Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="text-sm font-medium text-foreground/80"
              >
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 transition-all"
              />
              {state?.errors?.name && (
                <p className="text-xs text-red-500 dark:text-red-400">
                  {state.errors.name[0]}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-sm font-medium text-foreground/80"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 transition-all"
              />
              {state?.errors?.email && (
                <p className="text-xs text-red-500 dark:text-red-400">
                  {state.errors.email[0]}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-sm font-medium text-foreground/80"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Min 8 characters"
                autoComplete="new-password"
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 transition-all"
              />
              {state?.errors?.password && (
                <ul className="space-y-0.5">
                  {state.errors.password.map((err) => (
                    <li
                      key={err}
                      className="text-xs text-red-500 dark:text-red-400"
                    >
                      • {err}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Submit */}
            <button
              id="signup-submit"
              type="submit"
              disabled={pending}
              className="w-full mt-1 py-2.5 rounded-xl bg-accent hover:bg-brand-500 dark:hover:bg-brand-500 active:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-accent-foreground font-semibold text-sm transition-all duration-200 shadow-lg shadow-brand-500/20"
            >
              {pending ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-muted-foreground text-xs mt-6">
          Good coffee. Great moments.
        </p>
      </div>
    </div>
  );
}
