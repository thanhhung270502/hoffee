import { AppError } from "@/lib/errors";
import {
  findAllProducts,
  findProductById,
  findProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "./product.repository";
import type { CreateProductInput, UpdateProductInput } from "./product.schema";

type FindProductsParams = {
  categoryId?: string;
  page?: number;
  limit?: number;
};

export async function getProductsService(params: FindProductsParams = {}) {
  return findAllProducts(params);
}

export async function getActiveProductsService(params: FindProductsParams = {}) {
  return findAllProducts({ ...params, isActive: true });
}

export async function getProductByIdService(id: string) {
  const product = await findProductById(id);
  if (!product) throw new AppError("Product not found.", 404);
  return product;
}

export async function getProductBySlugService(slug: string) {
  const product = await findProductBySlug(slug);
  if (!product || !product.isActive) throw new AppError("Product not found.", 404);
  return product;
}

export async function createProductService(data: CreateProductInput) {
  const existing = await findProductBySlug(data.slug);
  if (existing) throw new AppError("A product with this slug already exists.", 409);

  return createProduct(data);
}

export async function updateProductService(data: UpdateProductInput) {
  const { id, ...rest } = data;

  if (rest.slug) {
    const existing = await findProductBySlug(rest.slug);
    if (existing && existing.id !== id) {
      throw new AppError("A product with this slug already exists.", 409);
    }
  }

  const product = await findProductById(id);
  if (!product) throw new AppError("Product not found.", 404);

  return updateProduct(id, rest);
}

export async function deleteProductService(id: string) {
  const product = await findProductById(id);
  if (!product) throw new AppError("Product not found.", 404);
  return deleteProduct(id);
}
