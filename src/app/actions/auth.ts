"use server";

import { redirect } from "next/navigation";
import { signupSchema, loginSchema } from "@/server/user/user.schema";
import { signupService, loginService, logoutService } from "@/server/user/user.service";
import { AppError } from "@/lib/errors";
import type { AuthFormState } from "@/server/user/user.schema";

export async function signup(
  state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await signupService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) {
      return { message: err.message };
    }
    return { message: "Something went wrong. Please try again." };
  }

  redirect("/dashboard");
}

export async function login(
  state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  let role: string;
  try {
    role = await loginService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) {
      return { message: err.message };
    }
    return { message: "Something went wrong. Please try again." };
  }

  if (role === "ADMIN") redirect("/admin");
  if (role === "STAFF") redirect("/pos");
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await logoutService();
  redirect("/login");
}
