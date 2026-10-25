// src/modules/warehouse/application/use-cases/list-locations.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    WAREHOUSE_REPOSITORY,
    type WarehouseRepositoryPort,
} from '../../domain/ports/warehouse.repository.js';
import {
    LOCATION_REPOSITORY,
    type LocationRepositoryPort,
} from '../../domain/ports/location.repository.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { Err } from '../../../../core/application/result.js';

export interface LocationItem {
    id: string;
    code: string;
    name: string | null;
    isActive: boolean;
}

@Injectable()
export class ListLocationsUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
        @Inject(LOCATION_REPOSITORY) private readonly locations: LocationRepositoryPort,
    ) { }

    async execute(warehouseId: string): Promise<Result<LocationItem[]>> {
        const w = await this.warehouses.findById(warehouseId);
        if (!w) {
            return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Warehouse not found'));
        }

        const locs = await this.locations.listByWarehouse(warehouseId);
        return Ok(
            locs.map((l) => ({
                id: l.id,
                code: l.code,
                name: l.name,
                isActive: l.isActive,
            })),
        );
    }
}