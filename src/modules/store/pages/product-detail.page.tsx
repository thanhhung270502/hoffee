import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getProductBySlugService } from "@/server/product/product.service";
import { AppError } from "@/lib/errors";
import { Badge, Button, Typography } from "@/shared/components/ui";

interface ProductDetailPageProps {
  slug: string;
}

export async function ProductDetailPage({ slug }: ProductDetailPageProps) {
  let product;
  try {
    product = await getProductBySlugService(slug);
  } catch (err) {
    if (err instanceof AppError && err.statusCode === 404) notFound();
    throw err;
  }

  const hasVariants = product.variants.length > 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Back link */}
      <div className="max-w-5xl mx-auto px-6 pt-6">
        <Link
          href="/shop"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to shop
        </Link>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-8xl opacity-20">☕</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-5">
            <Badge variant="primary">{product.category.name}</Badge>

            <Typography variant="h2" className="font-bold leading-tight">
              {product.name}
            </Typography>

            {product.description && (
              <Typography variant="body" color="muted">
                {product.description}
              </Typography>
            )}

            {/* Price */}
            {!hasVariants && (
              <Typography variant="h4" className="text-accent font-bold">
                {Number(product.price).toLocaleString("vi-VN")}₫
              </Typography>
            )}

            {/* Variants */}
            {hasVariants && (
              <div className="flex flex-col gap-3">
                <Typography variant="small" className="font-semibold text-neutral-700 dark:text-neutral-300">
                  Choose size / option
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex flex-col items-center px-4 py-2.5 rounded-xl border border-border bg-surface hover:border-primary-500 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium">{v.name}</span>
                      <span className="text-xs text-accent font-semibold mt-0.5">
                        {Number(v.price).toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stock */}
            <Typography variant="caption" color="muted">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </Typography>

            {/* Add to cart — placeholder for Phase 2 */}
            <Button
              variant="primary"
              size="lg"
              disabled={product.stock === 0}
              className="mt-2"
            >
              Add to cart
            </Button>

            <Typography variant="caption" color="muted" className="text-center">
              Cart & checkout coming soon.
            </Typography>
          </div>
        </div>
      </div>
    </div>
  );
}
