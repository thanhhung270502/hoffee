"use client";

import { useFieldArray, Control } from "react-hook-form";
import { Button, Typography } from "@/shared/components/ui";
import { RHFInput } from "@/shared/components";
import type { CreateProductInput } from "@/server/product/product.schema";

interface VariantFieldsProps {
  control: Control<CreateProductInput>;
}

export function VariantFields({ control }: VariantFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Typography variant="small" className="font-semibold text-neutral-700 dark:text-neutral-300">
          Variants
        </Typography>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-auto"
          onClick={() => append({ name: "", price: 0, stock: 0 })}
        >
          + Add Variant
        </Button>
      </div>

      {fields.length === 0 && (
        <Typography variant="caption" color="muted">
          No variants. Product uses the base price and stock above.
        </Typography>
      )}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="flex gap-3 items-start p-3 rounded-xl border border-border bg-neutral-50 dark:bg-neutral-800/50"
        >
          <div className="flex-1 grid grid-cols-3 gap-3">
            <RHFInput
              control={control}
              name={`variants.${index}.name`}
              label="Name"
              placeholder="e.g. Small"
              required
            />
            <RHFInput
              control={control}
              name={`variants.${index}.price`}
              label="Price (₫)"
              type="number"
              placeholder="0"
              required
            />
            <RHFInput
              control={control}
              name={`variants.${index}.stock`}
              label="Stock"
              type="number"
              placeholder="0"
              required
            />
          </div>
          <button
            type="button"
            onClick={() => remove(index)}
            className="mt-7 p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors shrink-0"
            aria-label="Remove variant"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
