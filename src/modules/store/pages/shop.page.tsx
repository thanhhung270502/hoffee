import { getActiveCategoriesService } from "@/server/category/category.service";
import { getActiveProductsService } from "@/server/product/product.service";
import { prisma } from "@/lib/prisma";
import { Typography } from "@/shared/components/ui";
import { ProductGrid } from "../components/ProductGrid";
import { CategoryFilter } from "../components/CategoryFilter";

interface ShopPageProps {
  searchParams: { category?: string; page?: string };
}

export async function ShopPage({ searchParams }: ShopPageProps) {
  const { category: categorySlug, page: pageStr } = searchParams;
  const page = Math.max(1, parseInt(pageStr ?? "1", 10) || 1);
  const limit = 12;

  let categoryId: string | undefined;
  if (categorySlug) {
    const cat = await prisma.category.findUnique({ where: { slug: categorySlug } });
    categoryId = cat?.id;
  }

  const [{ items: products, totalPages }, categories] = await Promise.all([
    getActiveProductsService({ categoryId, page, limit }),
    getActiveCategoriesService(),
  ]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Typography variant="h2" className="font-bold">
            Our Coffee
          </Typography>
          <Typography variant="body" color="muted" className="mt-1">
            Freshly roasted, carefully sourced.
          </Typography>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Category filter */}
        <CategoryFilter categories={categories} activeSlug={categorySlug} />

        {/* Product grid */}
        <ProductGrid products={products} />

        {/* Simple pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <a
                key={p}
                href={`/shop?${categorySlug ? `category=${categorySlug}&` : ""}page=${p}`}
                className={[
                  "px-3 py-1.5 text-sm rounded-full border transition-colors",
                  p === page
                    ? "bg-accent text-accent-foreground border-accent font-semibold"
                    : "border-border text-muted-foreground hover:bg-neutral-100 dark:hover:bg-neutral-700",
                ].join(" ")}
              >
                {p}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
