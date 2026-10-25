// src/lib/api/inventory.ts
import { api } from './client';
import type { InventoryRow, MovementRow, VariantStockEntry } from '@/types/inventory';
import type { StockInReason, StockOutReason, AllReason, MovementType } from '@/lib/constants/inventory';

export interface ListInventoryParams {
    page?: number;
    limit?: number;
    search?: string;
    warehouseId?: string;
    lowStockOnly?: boolean;
}

export interface ListMovementsParams {
    page?: number;
    limit?: number;
    warehouseId?: string;
    type?: MovementType;
    reason?: AllReason;
    transferGroup?: string;
    fromDate?: string;
    toDate?: string;
}

export interface StockInPayload {
    variantId: string;
    warehouseId: string;
    locationId?: string | null;
    quantity: number;
    reason: StockInReason;
    note?: string;
}

export interface StockOutPayload {
    variantId: string;
    warehouseId: string;
    locationId?: string | null;
    quantity: number;
    reason: StockOutReason;
    note?: string;
}

export interface TransferPayload {
    variantId: string;
    fromWarehouseId: string;
    fromLocationId?: string | null;
    toWarehouseId: string;
    toLocationId?: string | null;
    quantity: number;
    note?: string;
}

export interface SetLimitsPayload {
    minStock?: number;
    maxStock?: number | null;
}

export const inventoryApi = {
    list: (params: ListInventoryParams = {}) =>
        api
            .get<InventoryRow[]>('/inventory', { params })
            .then((r) => ({
                items: r.data,
                meta: (r as unknown as {
                    meta: { page: number; limit: number; total: number; totalPages: number };
                }).meta,
            })),

    variantStock: (variantId: string) =>
        api
            .get<VariantStockEntry[]>(`/inventory/variants/${variantId}/stock`)
            .then((r) => r.data),

    stockIn: (payload: StockInPayload) =>
        api
            .post<{ movementId: string; inventoryId: string; newQuantity: number }>(
                '/inventory/in',
                payload,
            )
            .then((r) => r.data),

    stockOut: (payload: StockOutPayload) =>
        api
            .post<{ movementId: string; inventoryId: string; newQuantity: number }>(
                '/inventory/out',
                payload,
            )
            .then((r) => r.data),

    transfer: (payload: TransferPayload) =>
        api
            .post<{
                transferGroup: string;
                outMovementId: string;
                inMovementId: string;
                sourceNewQuantity: number;
                destinationNewQuantity: number;
            }>('/inventory/transfer', payload)
            .then((r) => r.data),

    setLimits: (inventoryId: string, payload: SetLimitsPayload) =>
        api.patch(`/inventory/${inventoryId}/limits`, payload).then((r) => r.data),

    movements: (params: ListMovementsParams = {}) =>
        api
            .get<MovementRow[]>('/inventory/movements', { params })
            .then((r) => ({
                items: r.data,
                meta: (r as unknown as {
                    meta: { page: number; limit: number; total: number; totalPages: number };
                }).meta,
            })),
};