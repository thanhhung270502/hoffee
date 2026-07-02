import Link from "next/link";
import { getProductsService } from "@/server/product/product.service";
import { Button, Typography } from "@/shared/components/ui";
import { ProductTable } from "../components/ProductTable";

export async function ProductsPage() {
  const { items: products } = await getProductsService();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Typography variant="h3">Products</Typography>
          <Typography variant="small" color="muted" className="mt-1">
            {products.length} total
          </Typography>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="sm" className="w-auto px-6">
            + New Product
          </Button>
        </Link>
      </div>

      <ProductTable products={products} />
    </div>
  );
}
