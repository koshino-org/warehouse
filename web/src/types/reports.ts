// src/types/reports.ts
export interface DashboardStats {
    totalProducts: number;
    totalVariants: number;
    totalWarehouses: number;
    totalCategories: number;
    totalQuantityInStock: number;
    totalInventoryValue: number;
    lowStockCount: number;
    outOfStockCount: number;
}

export interface RecentMovement {
    id: string;
    type: string;
    reason: string;
    quantity: number;
    variantSku: string;
    productName: string;
    warehouseName: string;
    createdByName: string | null;
    createdAt: string;
}

export interface InventoryValueByWarehouse {
    warehouseId: string;
    warehouseCode: string;
    warehouseName: string;
    itemCount: number;
    totalQuantity: number;
    totalValue: number;
}

export interface InventoryValueByCategory {
    categoryId: string | null;
    categoryName: string | null;
    itemCount: number;
    totalQuantity: number;
    totalValue: number;
}

export interface MovementPeriod {
    date: string;
    inQuantity: number;
    outQuantity: number;
    transferCount: number;
    adjustmentCount: number;
}

export interface LowStockItem {
    inventoryId: string;
    variantId: string;
    variantSku: string;
    productName: string;
    warehouseName: string;
    locationCode: string | null;
    quantity: number;
    minStock: number;
    deficit: number;
}

export interface DashboardResult {
    stats: DashboardStats;
    recentMovements: RecentMovement[];
}

export interface InventoryValueResult {
    byWarehouse: InventoryValueByWarehouse[];
    byCategory: InventoryValueByCategory[];
    totalValue: number;
    totalQuantity: number;
}