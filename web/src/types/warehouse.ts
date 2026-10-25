// src/types/warehouse.ts
export interface Warehouse {
    id: string;
    code: string;
    name: string;
    address: string | null;
    isActive: boolean;
    createdAt: string;
}

export interface WarehouseDetail extends Warehouse {
    locations: Array<{ id: string; code: string; name: string | null; isActive: boolean }>;
}

export interface Paginated<T> {
    items: T[];
    meta: { page: number; limit: number; total: number; totalPages: number };
}