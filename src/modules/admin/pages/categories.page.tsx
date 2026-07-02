import Link from "next/link";
import { getCategoriesService } from "@/server/category/category.service";
import { Button, Typography } from "@/shared/components/ui";
import { CategoryTable } from "../components/CategoryTable";

export async function CategoriesPage() {
  const categories = await getCategoriesService();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Typography variant="h3">Categories</Typography>
          <Typography variant="small" color="muted" className="mt-1">
            {categories.length} total
          </Typography>
        </div>
        <Link href="/admin/categories/new">
          <Button variant="primary" size="sm" className="w-auto px-6">
            + New Category
          </Button>
        </Link>
      </div>

      <CategoryTable categories={categories} />
    </div>
  );
}
