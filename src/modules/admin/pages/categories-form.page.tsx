import { Typography } from "@/shared/components/ui";
import { CategoryForm } from "../components/CategoryForm";
import type { CreateCategoryInput } from "@/server/category/category.schema";

type InitialData = CreateCategoryInput & { id: string };

interface CategoryFormPageProps {
  initialData?: InitialData;
}

export function CategoryFormPage({ initialData }: CategoryFormPageProps) {
  const isEditing = !!initialData;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Typography variant="h3">
          {isEditing ? "Edit Category" : "New Category"}
        </Typography>
        <Typography variant="small" color="muted" className="mt-1">
          {isEditing ? `Editing "${initialData.name}"` : "Create a new product category"}
        </Typography>
      </div>

      <CategoryForm initialData={initialData} />
    </div>
  );
}
