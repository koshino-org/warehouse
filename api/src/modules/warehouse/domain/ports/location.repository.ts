// src/modules/warehouse/domain/ports/location.repository.ts
import type { Location } from '../../../../generated/prisma/client.js';

export interface CreateLocationInput {
    warehouseId: string;
    code: string;
    name?: string;
}

export interface UpdateLocationInput {
    name?: string;
    isActive?: boolean;
}

export interface RestoreLocationInput {
    name?: string;
}

export interface LocationRepositoryPort {
    findById(id: string): Promise<Location | null>;
    findByWarehouseAndCode(warehouseId: string, code: string): Promise<Location | null>;
    delete(id: string): Promise<void>;
    countMovements(locationId: string): Promise<number>;
    create(input: CreateLocationInput): Promise<Location>;
    update(id: string, input: UpdateLocationInput): Promise<Location>;
    listByWarehouse(warehouseId: string): Promise<Location[]>;
    countActiveInventory(locationId: string): Promise<number>;
}

export const LOCATION_REPOSITORY = Symbol('LOCATION_REPOSITORY');