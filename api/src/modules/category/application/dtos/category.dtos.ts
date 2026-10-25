// src/modules/category/application/dtos/category.dtos.ts
import { z } from 'zod';

const slugSchema = z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase with dashes');

export const CreateCategorySchema = z.object({
    name: z.string().min(1).max(120),
    slug: slugSchema,
    parentId: z.string().min(1).optional(),
});
export type CreateCategoryDto = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = z.object({
    name: z.string().min(1).max(120).optional(),
    slug: slugSchema.optional(),
    parentId: z.string().min(1).nullable().optional(),
});
export type UpdateCategoryDto = z.infer<typeof UpdateCategorySchema>;