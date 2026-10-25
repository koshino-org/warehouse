// src/modules/inventory/domain/ports/inventory.repository.ts
import { Prisma } from '../../../../generated/prisma/client.js';
import type { Inventory } from '../../../../generated/prisma/client.js';

export interface ListInventoryFilter {
    search?: string;
    variantId?: string;
    warehouseId?: string;
    locationId?: string;
    lowStockOnly?: boolean;
    skip: number;
    take: number;
}

export type InventoryListItem = Prisma.InventoryGetPayload<{
    include: {
        variant: {
            select: {
                id: true;
                sku: true;
                barcode: true;
                name: true;
                product: { select: { id: true; name: true; slug: true } };
            };
        };
        warehouse: { select: { id: true; code: true; name: true } };
        location: { select: { id: true; code: true; name: true } };
    };
}>;

export interface InventoryRepositoryPort {
    /**
     * Finds the inventory row (variant, warehouse, location).
     * locationId=null means the row without a location.
     */
    findOne(
        variantId: string,
        warehouseId: string,
        locationId: string | null,
    ): Promise<Inventory | null>;

    findByVariant(variantId: string): Promise<Inventory[]>;

    /**
     * Atomically decrements quantity IF enough stock exists.
     * Returns the new quantity or null if insufficient.
     */
    tryDecrement(
        id: string,
        amount: number,
    ): Promise<Inventory | null>;

    /** Adds to existing row or creates a new one. Returns the resulting row. */
    incrementOrCreate(input: {
        variantId: string;
        warehouseId: string;
        locationId: string | null;
        amount: number;
    }): Promise<Inventory>;

    setLimits(
        id: string,
        input: { minStock?: number; maxStock?: number | null },
    ): Promise<Inventory | null>;

    list(filter: ListInventoryFilter): Promise<{ items: InventoryListItem[]; total: number }>;

    countLowStock(): Promise<number>;
}

export const INVENTORY_REPOSITORY = Symbol('INVENTORY_REPOSITORY');