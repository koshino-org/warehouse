// src/modules/warehouse/domain/ports/warehouse.repository.ts
import type { Warehouse } from '../../../../generated/prisma/client.js';

export interface CreateWarehouseInput {
    code: string;
    name: string;
    address?: string;
}

export interface UpdateWarehouseInput {
    name?: string;
    address?: string | null;
    isActive?: boolean;
}

export interface ListWarehousesFilter {
    search?: string;
    isActive?: boolean;
    skip: number;
    take: number;
}

export interface WarehouseRepositoryPort {
    findById(id: string): Promise<Warehouse | null>;
    findByCode(code: string): Promise<Warehouse | null>;
    create(input: CreateWarehouseInput): Promise<Warehouse>;
    update(id: string, input: UpdateWarehouseInput): Promise<Warehouse>;
    delete(id: string): Promise<void>;
    list(filter: ListWarehousesFilter): Promise<{ items: Warehouse[]; total: number }>;
    countActiveInventory(warehouseId: string): Promise<number>;
    countMovements(warehouseId: string): Promise<number>;
}

export const WAREHOUSE_REPOSITORY = Symbol('WAREHOUSE_REPOSITORY');