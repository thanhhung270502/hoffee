import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1, { message: "Name is required." }).trim(),
  slug: z
    .string()
    .min(1, { message: "Slug is required." })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must be lowercase letters, numbers, and hyphens only.",
    })
    .trim(),
  description: z.string().trim().optional(),
  imageUrl: z.string().url({ message: "Must be a valid URL." }).optional().or(z.literal("")),
  isActive: z.boolean(),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  id: z.string().min(1),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export type CategoryFormState =
  | {
      errors?: {
        name?: string[];
        slug?: string[];
        description?: string[];
        imageUrl?: string[];
      };
      message?: string;
    }
  | undefined;
