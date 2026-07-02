import Link from "next/link";
import Image from "next/image";
import { Badge, Typography } from "@/shared/components/ui";

type ProductCardProduct = {
  id: string;
  name: string;
  slug: string;
  price: unknown;
  imageUrl: string | null;
  isActive: boolean;
  category: { name: string; slug: string };
  variants: { id: string; name: string; price: unknown }[];
};

interface ProductCardProps {
  product: ProductCardProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const minPrice =
    product.variants.length > 0
      ? Math.min(...product.variants.map((v) => Number(v.price)))
      : Number(product.price);

  const hasVariants = product.variants.length > 0;

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-border bg-surface overflow-hidden hover:shadow-lg hover:shadow-neutral-200/60 dark:hover:shadow-neutral-900/60 transition-all duration-200"
    >
      <div className="relative aspect-square bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl opacity-20">☕</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <Badge variant="primary">{product.category.name}</Badge>
        </div>
        <Typography variant="h6" className="line-clamp-2 leading-snug">
          {product.name}
        </Typography>
        <Typography variant="small" className="font-semibold text-accent">
          {hasVariants ? "from " : ""}
          {minPrice.toLocaleString("vi-VN")}₫
        </Typography>
      </div>
    </Link>
  );
}
