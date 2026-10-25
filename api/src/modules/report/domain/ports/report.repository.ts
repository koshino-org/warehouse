// src/modules/report/domain/ports/report.repository.ts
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
    createdAt: Date;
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

export type MovementGroupBy = 'day' | 'week';

export interface ReportRepositoryPort {
    getDashboardStats(): Promise<DashboardStats>;
    getRecentMovements(limit: number): Promise<RecentMovement[]>;
    getInventoryValueByWarehouse(): Promise<InventoryValueByWarehouse[]>;
    getInventoryValueByCategory(): Promise<InventoryValueByCategory[]>;
    getMovementPeriods(
        fromDate: Date,
        toDate: Date,
        groupBy: MovementGroupBy,
    ): Promise<MovementPeriod[]>;
    getLowStockItems(limit: number): Promise<LowStockItem[]>;
}

export const REPORT_REPOSITORY = Symbol('REPORT_REPOSITORY');