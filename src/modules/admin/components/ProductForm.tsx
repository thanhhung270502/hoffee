"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState } from "react";
import Link from "next/link";
import { createProductSchema } from "@/server/product/product.schema";
import { createProductAction, updateProductAction } from "@/app/actions/product";
import { Button, Typography } from "@/shared/components/ui";
import { RHFInput, FormProvider } from "@/shared/components";
import { VariantFields } from "./VariantFields";
import type { CreateProductInput, ProductVariantInput } from "@/server/product/product.schema";
import type { ProductFormState } from "@/server/product/product.schema";

type CategoryOption = { id: string; name: string };

type InitialData = CreateProductInput & {
  id: string;
  variants: ProductVariantInput[];
};

interface ProductFormProps {
  categories: CategoryOption[];
  initialData?: InitialData;
}

export function ProductForm({ categories, initialData }: ProductFormProps) {
  const isEditing = !!initialData;
  const action = isEditing ? updateProductAction : createProductAction;

  const [serverState, formAction] = useActionState<ProductFormState, FormData>(
    action,
    undefined
  );

  const [isPending, startTransition] = useTransition();

  const methods = useForm<CreateProductInput>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price ?? 0,
      imageUrl: initialData?.imageUrl ?? "",
      stock: initialData?.stock ?? 0,
      isActive: initialData?.isActive ?? true,
      categoryId: initialData?.categoryId ?? "",
      variants: initialData?.variants ?? [],
    },
  });

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = methods;

  function handleNameChange(value: string) {
    if (!isEditing) {
      const slug = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
      setValue("slug", slug);
    }
  }

  const onSubmit = handleSubmit((data) => {
    startTransition(() => {
      const formData = new FormData();
      if (isEditing) formData.set("id", initialData.id);
      formData.set("name", data.name);
      formData.set("slug", data.slug);
      formData.set("description", data.description ?? "");
      formData.set("price", String(data.price));
      formData.set("imageUrl", data.imageUrl ?? "");
      formData.set("stock", String(data.stock));
      formData.set("isActive", String(data.isActive ?? true));
      formData.set("categoryId", data.categoryId);

      (data.variants ?? []).forEach((v, i) => {
        formData.set(`variants[${i}].name`, v.name);
        formData.set(`variants[${i}].price`, String(v.price));
        formData.set(`variants[${i}].stock`, String(v.stock));
      });

      formAction(formData);
    });
  });

  return (
    <FormProvider formMethods={methods} onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      {serverState?.message && (
        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/30">
          <Typography variant="small" color="error">
            {serverState.message}
          </Typography>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <RHFInput
            control={control}
            name="name"
            label="Name"
            placeholder="e.g. Ethiopian Yirgacheffe"
            required
            onChange={(e) => handleNameChange(e.target.value)}
          />
        </div>

        <div className="col-span-2">
          <RHFInput
            control={control}
            name="slug"
            label="Slug"
            placeholder="e.g. ethiopian-yirgacheffe"
            required
          />
        </div>

        <div className="col-span-2">
          <RHFInput
            control={control}
            name="description"
            label="Description"
            placeholder="Product description…"
          />
        </div>

        <RHFInput
          control={control}
          name="price"
          label="Base Price (₫)"
          type="number"
          placeholder="0"
          required
        />

        <RHFInput
          control={control}
          name="stock"
          label="Base Stock"
          type="number"
          placeholder="0"
          required
        />

        <div className="col-span-2">
          <RHFInput
            control={control}
            name="imageUrl"
            label="Image URL"
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="col-span-2 flex flex-col gap-2">
          <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Category <span className="text-red-500 pl-0.5">*</span>
          </label>
          <select
            defaultValue={initialData?.categoryId ?? ""}
            onChange={(e) => setValue("categoryId", e.target.value)}
            className="w-full px-4 py-2.5 rounded-full bg-surface border border-neutral-300 dark:border-neutral-600 text-foreground text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-primary-500 transition-all"
            required
          >
            <option value="" disabled>
              Select a category…
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="text-xs text-red-500">{errors.categoryId.message}</p>
          )}
        </div>

        <div className="col-span-2 flex items-center gap-3">
          <input
            id="isActive"
            type="checkbox"
            defaultChecked={initialData?.isActive ?? true}
            onChange={(e) => setValue("isActive", e.target.checked)}
            className="w-4 h-4 accent-primary-500"
          />
          <label htmlFor="isActive" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Active (visible in store)
          </label>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <VariantFields control={control} />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isPending} loadingText="Saving…" className="w-auto px-8">
          {isEditing ? "Update Product" : "Create Product"}
        </Button>
        <Link href="/admin/products">
          <Button type="button" variant="secondary" className="w-auto px-8">
            Cancel
          </Button>
        </Link>
      </div>
    </FormProvider>
  );
}
