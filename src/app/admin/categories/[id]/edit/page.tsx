import { notFound } from "next/navigation";
import { getCategoryByIdService } from "@/server/category/category.service";
import { CategoryFormPage } from "@/modules/admin/pages/categories-form.page";
import { AppError } from "@/lib/errors";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let category;
  try {
    category = await getCategoryByIdService(id);
  } catch (err) {
    if (err instanceof AppError && err.statusCode === 404) notFound();
    throw err;
  }

  return (
    <CategoryFormPage
      initialData={{
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description ?? undefined,
        imageUrl: category.imageUrl ?? undefined,
        isActive: category.isActive,
      }}
    />
  );
}
