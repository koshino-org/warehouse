// src/modules/warehouse/application/use-cases/create-location.use-case.ts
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
import type { CreateLocationDto } from '../dtos/warehouse.dtos.js';

@Injectable()
export class CreateLocationUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
        @Inject(LOCATION_REPOSITORY) private readonly locations: LocationRepositoryPort,
    ) { }

    async execute(warehouseId: string, dto: CreateLocationDto): Promise<Result<{ id: string }>> {
        const w = await this.warehouses.findById(warehouseId);
        if (!w) {
            return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Warehouse not found'));
        }

        const existing = await this.locations.findByWarehouseAndCode(warehouseId, dto.code);
        if (existing) {
            return Err(
                new DomainError(
                    ErrorCode.LOCATION_CODE_TAKEN,
                    `Location code "${dto.code}" already exists in this warehouse`,
                ),
            );
        }
        const created = await this.locations.create({ warehouseId, ...dto });
        return Ok({ id: created.id });
    }
}