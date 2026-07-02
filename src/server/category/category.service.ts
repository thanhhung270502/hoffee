import { AppError } from "@/lib/errors";
import {
  findAllCategories,
  findActiveCategoriesForStore,
  findCategoryById,
  findCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./category.repository";
import type { CreateCategoryInput, UpdateCategoryInput } from "./category.schema";

export async function getCategoriesService() {
  return findAllCategories();
}

export async function getActiveCategoriesService() {
  return findActiveCategoriesForStore();
}

export async function getCategoryByIdService(id: string) {
  const category = await findCategoryById(id);
  if (!category) throw new AppError("Category not found.", 404);
  return category;
}

export async function createCategoryService(data: CreateCategoryInput) {
  const existing = await findCategoryBySlug(data.slug);
  if (existing) throw new AppError("A category with this slug already exists.", 409);
  return createCategory(data);
}

export async function updateCategoryService(data: UpdateCategoryInput) {
  const { id, ...rest } = data;

  if (rest.slug) {
    const existing = await findCategoryBySlug(rest.slug);
    if (existing && existing.id !== id) {
      throw new AppError("A category with this slug already exists.", 409);
    }
  }

  const category = await findCategoryById(id);
  if (!category) throw new AppError("Category not found.", 404);

  return updateCategory(id, rest);
}

export async function deleteCategoryService(id: string) {
  const category = await findCategoryById(id);
  if (!category) throw new AppError("Category not found.", 404);

  if (category._count.products > 0) {
    throw new AppError(
      "Cannot delete a category that has products. Remove or reassign the products first.",
      409
    );
  }

  return deleteCategory(id);
}
