"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState } from "react";
import Link from "next/link";
import { createCategorySchema } from "@/server/category/category.schema";
import { createCategoryAction, updateCategoryAction } from "@/app/actions/category";
import { Button, Typography } from "@/shared/components/ui";
import { RHFInput, FormProvider } from "@/shared/components";
import type { CreateCategoryInput } from "@/server/category/category.schema";
import type { CategoryFormState } from "@/server/category/category.schema";

type InitialData = CreateCategoryInput & { id: string };

interface CategoryFormProps {
  initialData?: InitialData;
}

export function CategoryForm({ initialData }: CategoryFormProps) {
  const isEditing = !!initialData;
  const action = isEditing ? updateCategoryAction : createCategoryAction;

  const [serverState, formAction] = useActionState<CategoryFormState, FormData>(
    action,
    undefined
  );

  const [isPending, startTransition] = useTransition();

  const methods = useForm<CreateCategoryInput>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      description: initialData?.description ?? "",
      imageUrl: initialData?.imageUrl ?? "",
      isActive: initialData?.isActive ?? true,
    },
  });

  const {
    control,
    handleSubmit,
    setValue,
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
      formData.set("imageUrl", data.imageUrl ?? "");
      formData.set("isActive", String(data.isActive ?? true));
      formAction(formData);
    });
  });

  return (
    <FormProvider formMethods={methods} onSubmit={onSubmit} className="space-y-6 max-w-lg">
      {serverState?.message && (
        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/30">
          <Typography variant="small" color="error">
            {serverState.message}
          </Typography>
        </div>
      )}

      <RHFInput
        control={control}
        name="name"
        label="Name"
        placeholder="e.g. Single Origin"
        required
        onChange={(e) => {
          handleNameChange(e.target.value);
        }}
      />

      <RHFInput
        control={control}
        name="slug"
        label="Slug"
        placeholder="e.g. single-origin"
        required
      />

      <RHFInput
        control={control}
        name="description"
        label="Description"
        placeholder="Optional description…"
      />

      <RHFInput
        control={control}
        name="imageUrl"
        label="Image URL"
        placeholder="https://example.com/image.jpg"
      />

      <div className="flex items-center gap-3">
        <input
          id="isActive"
          type="checkbox"
          defaultChecked={initialData?.isActive ?? true}
          onChange={(e) => setValue("isActive", e.target.checked)}
          className="w-4 h-4 accent-primary-500"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Active (visible to customers)
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isPending} loadingText="Saving…" className="w-auto px-8">
          {isEditing ? "Update Category" : "Create Category"}
        </Button>
        <Link href="/admin/categories">
          <Button type="button" variant="secondary" className="w-auto px-8">
            Cancel
          </Button>
        </Link>
      </div>
    </FormProvider>
  );
}
