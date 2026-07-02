import { getCategoriesService } from "@/server/category/category.service";
import { ProductFormPage } from "@/modules/admin/pages/products-form.page";

export default async function Page() {
  const categories = await getCategoriesService();

  return (
    <ProductFormPage
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
