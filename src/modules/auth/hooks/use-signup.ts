"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema } from "@/server/user/user.schema";
import type { SignupInput } from "@/server/user/user.schema";
import { signup } from "@/app/actions/auth";

export const useSignup = () => {
  const [isPending, startTransition] = useTransition();

  const methods = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { handleSubmit, setError } = methods;

  const onSubmit = handleSubmit((data: SignupInput) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("name", data.name);
      formData.set("email", data.email);
      formData.set("password", data.password);

      const result = await signup(undefined, formData);

      if (result?.errors) {
        if (result.errors.name) {
          setError("name", { message: result.errors.name[0] });
        }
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
