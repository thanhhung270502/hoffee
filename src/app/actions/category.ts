"use server";

import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { createCategorySchema, updateCategorySchema } from "@/server/category/category.schema";
import {
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
} from "@/server/category/category.service";
import type { CategoryFormState } from "@/server/category/category.schema";

export async function createCategoryAction(
  state: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  const parsed = createCategorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    imageUrl: formData.get("imageUrl") || undefined,
    isActive: formData.get("isActive") === "true",
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await createCategoryService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) return { message: err.message };
    return { message: "Something went wrong. Please try again." };
  }

  redirect("/admin/categories");
}

export async function updateCategoryAction(
  state: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  const parsed = updateCategorySchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    imageUrl: formData.get("imageUrl") || undefined,
    isActive: formData.get("isActive") === "true",
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await updateCategoryService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) return { message: err.message };
    return { message: "Something went wrong. Please try again." };
  }

  redirect("/admin/categories");
}

export async function deleteCategoryAction(id: string): Promise<{ message?: string }> {
  try {
    await deleteCategoryService(id);
    return {};
  } catch (err) {
    if (err instanceof AppError) return { message: err.message };
    return { message: "Something went wrong. Please try again." };
  }
}
