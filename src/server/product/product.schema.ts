import { z } from "zod";

export const productVariantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, { message: "Variant name is required." }).trim(),
  price: z
    .number()
    .positive({ message: "Price must be greater than 0." }),
  stock: z
    .number()
    .int()
    .min(0, { message: "Stock cannot be negative." }),
});

export const createProductSchema = z.object({
  name: z.string().min(1, { message: "Name is required." }).trim(),
  slug: z
    .string()
    .min(1, { message: "Slug is required." })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must be lowercase letters, numbers, and hyphens only.",
    })
    .trim(),
  description: z.string().trim().optional(),
  price: z
    .number()
    .positive({ message: "Price must be greater than 0." }),
  imageUrl: z.string().url({ message: "Must be a valid URL." }).optional().or(z.literal("")),
  stock: z
    .number()
    .int()
    .min(0, { message: "Stock cannot be negative." }),
  isActive: z.boolean(),
  categoryId: z.string().min(1, { message: "Category is required." }),
  variants: z.array(productVariantSchema),
});

export const updateProductSchema = createProductSchema.partial().extend({
  id: z.string().min(1),
});

export type ProductVariantInput = z.infer<typeof productVariantSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export type ProductFormState =
  | {
      errors?: {
        name?: string[];
        slug?: string[];
        description?: string[];
        price?: string[];
        imageUrl?: string[];
        stock?: string[];
        categoryId?: string[];
        variants?: string[];
      };
      message?: string;
    }
  | undefined;
