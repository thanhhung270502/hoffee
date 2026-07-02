import { notFound } from "next/navigation";
import { getProductByIdService } from "@/server/product/product.service";
import { getCategoriesService } from "@/server/category/category.service";
import { ProductFormPage } from "@/modules/admin/pages/products-form.page";
import { AppError } from "@/lib/errors";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let product;
  try {
    product = await getProductByIdService(id);
  } catch (err) {
    if (err instanceof AppError && err.statusCode === 404) notFound();
    throw err;
  }

  const categories = await getCategoriesService();

  return (
    <ProductFormPage
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      initialData={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description ?? undefined,
        price: Number(product.price),
        imageUrl: product.imageUrl ?? undefined,
        stock: product.stock,
        isActive: product.isActive,
        categoryId: product.categoryId,
        variants: product.variants.map((v) => ({
          name: v.name,
          price: Number(v.price),
          stock: v.stock,
        })),
      }}
    />
  );
}
