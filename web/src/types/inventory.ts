// src/types/inventory.ts
export interface InventoryRow {
    id: string;
    tenantId: string;
    variantId: string;
    warehouseId: string;
    locationId: string | null;
    quantity: number;
    reserved: number;
    minStock: number;
    maxStock: number | null;
    updatedAt: string;
    variant: {
        id: string;
        sku: string;
        barcode: string | null;
        name: string | null;
        product: { id: string; name: string; slug: string };
    };
    warehouse: { id: string; code: string; name: string };
    location: { id: string; code: string; name: string | null } | null;
}

export interface MovementRow {
    id: string;
    type: 'IN' | 'OUT' | 'TRANSFER' | 'ADJUSTMENT';
    reason: string;
    quantity: number;
    note: string | null;
    transferGroup: string | null;
    createdAt: string;
    variant: {
        id: string;
        sku: string;
        product: { id: string; name: string };
    };
    warehouse: { id: string; code: string; name: string };
    location: { id: string; code: string } | null;
    createdBy: { id: string; email: string; fullName: string | null };
}

export interface VariantStockEntry {
    warehouseId: string;
    warehouseCode: string;
    warehouseName: string;
    locationId: string | null;
    locationCode: string | null;
    quantity: number;
    reserved: number;
    available: number;
    minStock: number;
    maxStock: number | null;
}