import { Typography } from "@/shared/components/ui";
import { ProductForm } from "../components/ProductForm";
import type { CreateProductInput, ProductVariantInput } from "@/server/product/product.schema";

type CategoryOption = { id: string; name: string };

type InitialData = CreateProductInput & {
  id: string;
  variants: ProductVariantInput[];
};

interface ProductFormPageProps {
  categories: CategoryOption[];
  initialData?: InitialData;
}

export function ProductFormPage({ categories, initialData }: ProductFormPageProps) {
  const isEditing = !!initialData;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Typography variant="h3">
          {isEditing ? "Edit Product" : "New Product"}
        </Typography>
        <Typography variant="small" color="muted" className="mt-1">
          {isEditing ? `Editing "${initialData.name}"` : "Add a new product to your catalog"}
        </Typography>
      </div>

      <ProductForm categories={categories} initialData={initialData} />
    </div>
  );
}
