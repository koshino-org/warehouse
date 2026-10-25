// src/modules/inventory/application/dtos/inventory.dtos.ts
import { z } from 'zod';

export const MovementReasonEnum = z.enum([
    'PURCHASE',
    'SALE',
    'RETURN',
    'DAMAGE',
    'LOSS',
    'FOUND',
    'RECOUNT',
    'TRANSFER',
    'MANUAL',
]);

export const MovementTypeEnum = z.enum(['IN', 'OUT', 'TRANSFER', 'ADJUSTMENT']);

const quantitySchema = z.number().int().positive().max(1_000_000);

const stockInReasons = [
    'PURCHASE',
    'RETURN',
    'FOUND',
    'RECOUNT',
    'MANUAL',
] as const;

const stockOutReasons = [
    'SALE',
    'RETURN',
    'DAMAGE',
    'LOSS',
    'RECOUNT',
    'MANUAL',
] as const;

export const StockInSchema = z.object({
    variantId: z.string().min(1),
    warehouseId: z.string().min(1),
    locationId: z.string().min(1).nullable().optional(),
    quantity: quantitySchema,
    reason: z.enum(stockInReasons),
    note: z.string().max(500).optional(),
});
export type StockInDto = z.infer<typeof StockInSchema>;

export const StockOutSchema = z.object({
    variantId: z.string().min(1),
    warehouseId: z.string().min(1),
    locationId: z.string().min(1).nullable().optional(),
    quantity: quantitySchema,
    reason: z.enum(stockOutReasons),
    note: z.string().max(500).optional(),
});
export type StockOutDto = z.infer<typeof StockOutSchema>;

export const TransferSchema = z
    .object({
        variantId: z.string().min(1),
        fromWarehouseId: z.string().min(1),
        fromLocationId: z.string().min(1).nullable().optional(),
        toWarehouseId: z.string().min(1),
        toLocationId: z.string().min(1).nullable().optional(),
        quantity: quantitySchema,
        note: z.string().max(500).optional(),
    })
    .refine(
        (v) =>
            v.fromWarehouseId !== v.toWarehouseId ||
            (v.fromLocationId ?? null) !== (v.toLocationId ?? null),
        { message: 'Source and destination must be different', path: ['toWarehouseId'] },
    );
export type TransferDto = z.infer<typeof TransferSchema>;

export const SetLimitsSchema = z.object({
    minStock: z.number().int().nonnegative().max(1_000_000).optional(),
    maxStock: z.number().int().nonnegative().max(10_000_000).nullable().optional(),
});
export type SetLimitsDto = z.infer<typeof SetLimitsSchema>;

export const ListInventorySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().max(200).optional(),
    variantId: z.string().min(1).optional(),
    warehouseId: z.string().min(1).optional(),
    locationId: z.string().min(1).optional(),
    lowStockOnly: z
        .union([z.literal('true'), z.literal('false')])
        .transform((v) => v === 'true')
        .optional(),
});
export type ListInventoryDto = z.infer<typeof ListInventorySchema>;

export const ListMovementsSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    variantId: z.string().min(1).optional(),
    warehouseId: z.string().min(1).optional(),
    type: MovementTypeEnum.optional(),
    reason: MovementReasonEnum.optional(),
    transferGroup: z.string().min(1).optional(),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
});
export type ListMovementsDto = z.infer<typeof ListMovementsSchema>;