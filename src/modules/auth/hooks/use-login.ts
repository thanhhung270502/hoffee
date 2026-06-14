"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/server/user/user.schema";
import type { LoginInput } from "@/server/user/user.schema";
import { login } from "@/app/actions/auth";

export const useLogin = () => {
  const [isPending, startTransition] = useTransition();

  const methods = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { handleSubmit, setError } = methods;

  const onSubmit = handleSubmit((data: LoginInput) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("email", data.email);
      formData.set("password", data.password);

      const result = await login(undefined, formData);

      if (result?.errors) {
        if (result.errors.email) {
          setError("email", { message: result.errors.email[0] });
        }
        if (result.errors.password) {
          setError("password", { message: result.errors.password[0] });
        }
        return;
      }

      if (result?.message) {
        setError("root", { message: result.message });
        return;
      }
    });
  });

  return {
    methods,
    onSubmit,
    isPending,
  };
};
