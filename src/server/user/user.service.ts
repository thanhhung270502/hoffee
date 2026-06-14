import bcrypt from "bcryptjs";
import { AppError } from "@/lib/errors";
import { createSession, deleteSession } from "@/lib/session";
import { createUser, findUserByEmail } from "./user.repository";
import type { SignupInput, LoginInput } from "./user.schema";

export async function signupService(input: SignupInput): Promise<void> {
  const existingUser = await findUserByEmail(input.email);
  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);
  const user = await createUser({
    name: input.name,
    email: input.email,
    password: hashedPassword,
  });

  await createSession(user.id, user.role);
}

export async function loginService(input: LoginInput): Promise<string> {
  const user = await findUserByEmail(input.email);
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const passwordsMatch = await bcrypt.compare(input.password, user.password);
  if (!passwordsMatch) {
    throw new AppError("Invalid email or password.", 401);
  }

  await createSession(user.id, user.role);
  return user.role;
}

export async function logoutService(): Promise<void> {
  await deleteSession();
}
