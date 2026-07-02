import { prisma } from "@/lib/prisma";
import type { CreateProductInput, UpdateProductInput } from "./product.schema";

const productInclude = {
  category: true,
  variants: {
    orderBy: { createdAt: "asc" as const },
  },
};

type FindAllProductsParams = {
  categoryId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export async function findAllProducts({
  categoryId,
  isActive,
  page = 1,
  limit = 20,
}: FindAllProductsParams = {}) {
  const where = {
    ...(categoryId ? { categoryId } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function findProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: productInclude,
  });
}

export async function findProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
}

export async function createProduct(data: CreateProductInput) {
  return prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
      price: data.price,
      imageUrl: data.imageUrl || null,
      stock: data.stock,
      isActive: data.isActive ?? true,
      categoryId: data.categoryId,
      variants: {
        create: data.variants.map((v) => ({
          name: v.name,
          price: v.price,
          stock: v.stock,
        })),
      },
    },
    include: productInclude,
  });
}

export async function updateProduct(id: string, data: Omit<UpdateProductInput, "id">) {
  return prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.slug !== undefined && { slug: data.slug }),
        ...(data.description !== undefined && { description: data.description ?? null }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl || null }),
        ...(data.stock !== undefined && { stock: data.stock }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      },
    });

    if (data.variants !== undefined) {
      await tx.productVariant.deleteMany({ where: { productId: id } });
      if (data.variants.length > 0) {
        await tx.productVariant.createMany({
          data: data.variants.map((v) => ({
            productId: id,
            name: v.name,
            price: v.price,
            stock: v.stock,
          })),
        });
      }
    }

    return tx.product.findUnique({ where: { id }, include: productInclude });
  });
}

export async function deleteProduct(id: string) {
  return prisma.product.delete({ where: { id } });
}
