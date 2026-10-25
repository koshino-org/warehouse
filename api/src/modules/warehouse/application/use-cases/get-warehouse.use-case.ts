// src/modules/warehouse/application/use-cases/get-warehouse.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    WAREHOUSE_REPOSITORY,
    type WarehouseRepositoryPort,
} from '../../domain/ports/warehouse.repository.js';
import {
    LOCATION_REPOSITORY,
    type LocationRepositoryPort,
} from '../../domain/ports/location.repository.js';

export interface WarehouseDetail {
    id: string;
    code: string;
    name: string;
    address: string | null;
    isActive: boolean;
    createdAt: Date;
    locations: Array<{ id: string; code: string; name: string | null; isActive: boolean }>;
}

@Injectable()
export class GetWarehouseUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
        @Inject(LOCATION_REPOSITORY) private readonly locations: LocationRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<WarehouseDetail>> {
        const w = await this.warehouses.findById(id);
        if (!w) {
            return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Warehouse not found'));
        }

        const locs = await this.locations.listByWarehouse(w.id);
        return Ok({
            id: w.id,
            code: w.code,
            name: w.name,
            address: w.address,
            isActive: w.isActive,
            createdAt: w.createdAt,
            locations: locs.map((l) => ({
                id: l.id,
                code: l.code,
                name: l.name,
                isActive: l.isActive,
            })),
        });
    }
}