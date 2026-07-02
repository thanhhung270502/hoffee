import Link from "next/link";
import { cn } from "@/shared/utils";

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
};

interface CategoryFilterProps {
  categories: CategoryOption[];
  activeSlug?: string;
}

export function CategoryFilter({ categories, activeSlug }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href="/shop"
        className={cn(
          "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
          !activeSlug
            ? "bg-accent text-accent-foreground border-accent"
            : "border-border text-muted-foreground hover:border-primary-500 hover:text-foreground"
        )}
      >
        All
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/shop?category=${cat.slug}`}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
            activeSlug === cat.slug
              ? "bg-accent text-accent-foreground border-accent"
              : "border-border text-muted-foreground hover:border-primary-500 hover:text-foreground"
          )}
        >
          {cat.name}
          <span className="ml-1.5 text-xs opacity-60">{cat._count.products}</span>
        </Link>
      ))}
    </div>
  );
}
