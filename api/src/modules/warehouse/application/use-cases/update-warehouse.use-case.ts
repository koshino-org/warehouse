// src/modules/warehouse/application/use-cases/update-warehouse.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    WAREHOUSE_REPOSITORY,
    type WarehouseRepositoryPort,
} from '../../domain/ports/warehouse.repository.js';
import type { UpdateWarehouseDto } from '../dtos/warehouse.dtos.js';

@Injectable()
export class UpdateWarehouseUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
    ) { }

    async execute(id: string, dto: UpdateWarehouseDto): Promise<Result<void>> {
        const w = await this.warehouses.findById(id);
        if (!w) {
            return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Warehouse not found'));
        }
        await this.warehouses.update(id, {
            name: dto.name,
            address: dto.address,
            isActive: dto.isActive,
        });
        return Ok(undefined);
    }
}