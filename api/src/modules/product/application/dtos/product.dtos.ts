// src/modules/product/application/dtos/product.dtos.ts
import { z } from 'zod';

const slugSchema = z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase with dashes');

const skuSchema = z
    .string()
    .min(1)
    .max(80)
    .regex(/^[A-Za-z0-9._-]+$/, 'SKU must be alphanumeric with . _ -');

const attributesSchema = z.record(z.string(), z.unknown());

const barcodeSchema = z.string().min(1).max(80);

const priceSchema = z.number().nonnegative().max(99999999999.99);

export const VariantInputSchema = z.object({
    sku: skuSchema,
    barcode: barcodeSchema.optional(),
    name: z.string().max(120).optional(),
    attributes: attributesSchema.optional(),
    costPrice: priceSchema.optional(),
    salePrice: priceSchema.optional(),
    isActive: z.boolean().optional(),
});
export type VariantInputDto = z.infer<typeof VariantInputSchema>;

export const ImageInputSchema = z.object({
    url: z.string().url().max(1000),
    alt: z.string().max(200).optional(),
    position: z.number().int().nonnegative().optional(),
});
export type ImageInputDto = z.infer<typeof ImageInputSchema>;

export const CreateProductSchema = z.object({
    name: z.string().min(2).max(200),
    slug: slugSchema,
    description: z.string().max(5000).optional(),
    brand: z.string().max(120).optional(),
    categoryId: z.string().min(1).optional(),
    unitId: z.string().min(1).optional(),
    isActive: z.boolean().optional(),
    images: z.array(ImageInputSchema).max(20).optional(),
    variants: z.array(VariantInputSchema).min(1).max(200).optional(),
});
export type CreateProductDto = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = z.object({
    name: z.string().min(2).max(200).optional(),
    slug: slugSchema.optional(),
    description: z.string().max(5000).nullable().optional(),
    brand: z.string().max(120).nullable().optional(),
    categoryId: z.string().min(1).nullable().optional(),
    unitId: z.string().min(1).nullable().optional(),
    isActive: z.boolean().optional(),
});
export type UpdateProductDto = z.infer<typeof UpdateProductSchema>;

export const ListProductsSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().max(200).optional(),
    categoryId: z.string().min(1).optional(),
    unitId: z.string().min(1).optional(),
    isActive: z
        .union([z.literal('true'), z.literal('false')])
        .transform((v) => v === 'true')
        .optional(),
});
export type ListProductsDto = z.infer<typeof ListProductsSchema>;

export const CreateVariantSchema = VariantInputSchema;
export type CreateVariantDto = z.infer<typeof CreateVariantSchema>;

export const UpdateVariantSchema = z.object({
    barcode: barcodeSchema.nullable().optional(),
    name: z.string().max(120).nullable().optional(),
    attributes: attributesSchema.nullable().optional(),
    costPrice: priceSchema.nullable().optional(),
    salePrice: priceSchema.nullable().optional(),
    isActive: z.boolean().optional(),
});
export type UpdateVariantDto = z.infer<typeof UpdateVariantSchema>;