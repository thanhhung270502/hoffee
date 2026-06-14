"use client";

import {
  ThemeToggle,
  Button,
  RHFInput,
  FormProvider,
  Typography,
} from "@/shared/components";
import { useSignup } from "../hooks";
import Image from "next/image";

export function SignupPage() {
  const { methods, onSubmit, isPending } = useSignup();
  const {
    control,
    formState: { errors },
  } = methods;

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-neutral-100 via-primary-100 to-primary-100 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-900 relative overflow-hidden transition-colors duration-300">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-300/30 dark:bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-primary-300/25 dark:bg-neutral-700/15 rounded-full blur-3xl pointer-events-none" />

      {/* Theme toggle — top right */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-sm px-4">
        {/* Card */}
        <div className="glass flex flex-col gap-6 rounded-4xl p-12 shadow-xl shadow-neutral-300/30 dark:shadow-neutral-900/50">
          <div className="flex items-center justify-center">
            <Image
              src="/images/logo.png"
              alt="Hoffee"
              width={140}
              height={140}
              className="text-center object-contain"
            />
          </div>
          {/* Header */}
          <div className="text-center">
            <Typography variant="h2" color="default" className="font-bold">
              Create your account
            </Typography>
            <Typography variant="body" color="muted" className="mt-2">
              Good coffee. Great moments.
            </Typography>
          </div>

          {/* Global error */}
          {errors.root?.message && (
            <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/30">
              <Typography variant="small" color="error">
                {errors.root.message}
              </Typography>
            </div>
          )}

          <FormProvider formMethods={methods} onSubmit={onSubmit}>
            <div className="space-y-5">
              <RHFInput
                control={control}
                name="name"
                label="Full name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                required
              />

              <RHFInput
                control={control}
                name="email"
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />

              <RHFInput
                control={control}
                name="password"
                label="Password"
                type="password"
                placeholder="Min 8 characters"
                autoComplete="new-password"
                required
              />

              <Button
                id="signup-submit"
                type="submit"
                loading={isPending}
                loadingText="Creating account…"
                className="mt-1"
              >
                Create account
              </Button>
            </div>
          </FormProvider>

          <Typography variant="small" color="muted" className="text-center">
            Already have an account?{" "}
            <a
              href="/login"
              className="text-accent hover:text-primary-500 dark:hover:text-primary-300 transition-colors font-medium"
            >
              Sign in
            </a>
          </Typography>
        </div>
      </div>
    </div>
  );
}
