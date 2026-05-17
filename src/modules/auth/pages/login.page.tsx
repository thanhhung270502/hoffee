"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { ThemeToggle, Input, Button } from "@/shared/components";
import type { AuthFormState } from "@/server/user/user.schema";

export function LoginPage() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    login,
    undefined,
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-warm-100 via-cream-50 to-brand-50 dark:from-espresso-950 dark:via-espresso-900 dark:to-warm-950 relative overflow-hidden transition-colors duration-300">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-300/30 dark:bg-brand-700/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cream-300/25 dark:bg-cream-800/15 rounded-full blur-3xl pointer-events-none" />

      {/* Theme toggle — top right */}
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
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Don&apos;t have an account?{" "}
              <a
                href="/signup"
                className="text-accent hover:text-brand-500 dark:hover:text-brand-300 transition-colors font-medium"
              >
                Sign up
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
            <Input
              label="Email address"
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={state?.errors?.email?.[0]}
            />

            <Input
              label="Password"
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              error={state?.errors?.password?.[0]}
            />

            <Button
              id="login-submit"
              type="submit"
              loading={pending}
              loadingText="Signing in…"
              className="mt-1"
            >
              Sign in
            </Button>
          </form>
        </div>

        <p className="text-center text-muted-foreground text-xs mt-6">
          Good coffee. Great moments.
        </p>
      </div>
    </div>
  );
}
