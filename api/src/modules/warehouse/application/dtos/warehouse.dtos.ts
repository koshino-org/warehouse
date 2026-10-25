// src/modules/warehouse/application/dtos/warehouse.dtos.ts
import { z } from 'zod';

const codeSchema = z
    .string()
    .min(1)
    .max(50)
    .regex(/^[A-Za-z0-9_-]+$/, 'Code must be alphanumeric with - or _');

export const CreateWarehouseSchema = z.object({
    code: codeSchema.transform((v) => v.toUpperCase()),
    name: z.string().min(2).max(120),
    address: z.string().max(500).optional(),
});
export type CreateWarehouseDto = z.infer<typeof CreateWarehouseSchema>;

export const UpdateWarehouseSchema = z.object({
    name: z.string().min(2).max(120).optional(),
    address: z.string().max(500).nullable().optional(),
    isActive: z.boolean().optional(),
});
export type UpdateWarehouseDto = z.infer<typeof UpdateWarehouseSchema>;

export const ListWarehousesSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().max(120).optional(),
    isActive: z
        .union([z.literal('true'), z.literal('false')])
        .transform((v) => v === 'true')
        .optional(),
});
export type ListWarehousesDto = z.infer<typeof ListWarehousesSchema>;

export const CreateLocationSchema = z.object({
    code: codeSchema.transform((v) => v.toUpperCase()),
    name: z.string().max(120).optional(),
});
export type CreateLocationDto = z.infer<typeof CreateLocationSchema>;

export const UpdateLocationSchema = z.object({
    name: z.string().max(120).nullable().optional(),
    isActive: z.boolean().optional(),
});
export type UpdateLocationDto = z.infer<typeof UpdateLocationSchema>;