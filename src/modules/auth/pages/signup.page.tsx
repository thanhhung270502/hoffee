"use client";

import { useActionState } from "react";
import { signup } from "@/app/actions/auth";
import type { AuthFormState } from "@/server/user/user.schema";

export function SignupPage() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    signup,
    undefined
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-espresso-950 via-espresso-900 to-warm-950 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-700/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-cream-800/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md px-4">
        {/* Logo mark */}
        <div className="text-center mb-8">
          <span className="text-4xl">☕</span>
          <p className="mt-2 text-brand-400 text-xs font-semibold tracking-[0.2em] uppercase">
            Hoffee
          </p>
        </div>

        {/* Card */}
        <div className="bg-espresso-900/60 backdrop-blur-xl border border-warm-800/30 rounded-2xl p-8 shadow-2xl shadow-espresso-950/50">
          {/* Header */}
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-semibold text-warm-50">
              Create your account
            </h1>
            <p className="text-sm text-warm-500 mt-1">
              Already have an account?{" "}
              <a
                href="/login"
                className="text-brand-400 hover:text-brand-300 transition-colors font-medium"
              >
                Sign in
              </a>
            </p>
          </div>

          {/* Global error */}
          {state?.message && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-900/30 border border-red-700/30 text-red-400 text-sm">
              {state.message}
            </div>
          )}

          <form action={action} className="space-y-5">
            {/* Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="text-sm font-medium text-warm-300"
              >
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                className="w-full px-4 py-2.5 rounded-xl bg-espresso-950/70 border border-warm-800/50 text-warm-100 placeholder-warm-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-600/60 transition-all"
              />
              {state?.errors?.name && (
                <p className="text-xs text-red-400">{state.errors.name[0]}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-sm font-medium text-warm-300"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-4 py-2.5 rounded-xl bg-espresso-950/70 border border-warm-800/50 text-warm-100 placeholder-warm-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-600/60 transition-all"
              />
              {state?.errors?.email && (
                <p className="text-xs text-red-400">{state.errors.email[0]}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-sm font-medium text-warm-300"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Min 8 characters"
                autoComplete="new-password"
                className="w-full px-4 py-2.5 rounded-xl bg-espresso-950/70 border border-warm-800/50 text-warm-100 placeholder-warm-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-600/60 transition-all"
              />
              {state?.errors?.password && (
                <ul className="space-y-0.5">
                  {state.errors.password.map((err) => (
                    <li key={err} className="text-xs text-red-400">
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
              className="w-full mt-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 active:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-brand-900/40 hover:shadow-brand-800/50"
            >
              {pending ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-warm-700 text-xs mt-6">
          Good coffee. Great moments.
        </p>
      </div>
    </div>
  );
}
