"use server";

import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { createProductSchema, updateProductSchema } from "@/server/product/product.schema";
import {
  createProductService,
  updateProductService,
  deleteProductService,
} from "@/server/product/product.service";
import type { ProductFormState } from "@/server/product/product.schema";

function parseVariantsFromFormData(formData: FormData) {
  const variants: { name: string; price: string; stock: string }[] = [];
  let i = 0;
  while (formData.get(`variants[${i}].name`) !== null) {
    variants.push({
      name: formData.get(`variants[${i}].name`) as string,
      price: formData.get(`variants[${i}].price`) as string,
      stock: formData.get(`variants[${i}].stock`) as string,
    });
    i++;
  }
  return variants;
}

export async function createProductAction(
  state: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const variants = parseVariantsFromFormData(formData);

  const parsed = createProductSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    price: parseFloat(formData.get("price") as string),
    imageUrl: formData.get("imageUrl") || undefined,
    stock: parseInt(formData.get("stock") as string, 10),
    isActive: formData.get("isActive") === "true",
    categoryId: formData.get("categoryId"),
    variants: variants.map((v) => ({
      name: v.name,
      price: parseFloat(v.price),
      stock: parseInt(v.stock, 10),
    })),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await createProductService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) return { message: err.message };
    return { message: "Something went wrong. Please try again." };
  }

  redirect("/admin/products");
}

export async function updateProductAction(
  state: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const variants = parseVariantsFromFormData(formData);

  const parsed = updateProductSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    price: parseFloat(formData.get("price") as string),
    imageUrl: formData.get("imageUrl") || undefined,
    stock: parseInt(formData.get("stock") as string, 10),
    isActive: formData.get("isActive") === "true",
    categoryId: formData.get("categoryId"),
    variants: variants.map((v) => ({
      name: v.name,
      price: parseFloat(v.price),
      stock: parseInt(v.stock, 10),
    })),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await updateProductService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) return { message: err.message };
    return { message: "Something went wrong. Please try again." };
  }

  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<{ message?: string }> {
  try {
    await deleteProductService(id);
    return {};
  } catch (err) {
    if (err instanceof AppError) return { message: err.message };
    return { message: "Something went wrong. Please try again." };
  }
}
