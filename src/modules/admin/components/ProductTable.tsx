"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Typography } from "@/shared/components/ui";
import { deleteProductAction } from "@/app/actions/product";

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  price: unknown;
  stock: number;
  isActive: boolean;
  category: { name: string };
};

interface ProductTableProps {
  products: ProductRow[];
}

export function ProductTable({ products }: ProductTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleDelete(id: string) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    setDeletingId(id);
    setErrorMsg(null);
    startTransition(async () => {
      const result = await deleteProductAction(id);
      setDeletingId(null);
      if (result.message) {
        setErrorMsg(result.message);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMsg && (
        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/30">
          <Typography variant="small" color="error">
            {errorMsg}
          </Typography>
        </div>
      )}

      <div className="rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 dark:bg-neutral-800 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Category</th>
              <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Price</th>
              <th className="text-center px-4 py-3 font-semibold text-muted-foreground">Stock</th>
              <th className="text-center px-4 py-3 font-semibold text-muted-foreground">Status</th>
              <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-muted-foreground">
                  No products yet.{" "}
                  <Link href="/admin/products/new" className="text-accent underline">
                    Create one
                  </Link>
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr
                key={p.id}
                className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.category.name}</td>
                <td className="px-4 py-3 text-right font-mono">
                  {Number(p.price).toLocaleString("vi-VN")}₫
                </td>
                <td className="px-4 py-3 text-center">{p.stock}</td>
                <td className="px-4 py-3 text-center">
                  <Badge variant={p.isActive ? "success" : "default"}>
                    {p.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/products/${p.id}/edit`}>
                      <Button variant="secondary" size="sm">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(p.id)}
                      loading={isPending && deletingId === p.id}
                      loadingText="Deleting…"
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
