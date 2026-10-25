// src/modules/warehouse/application/use-cases/create-warehouse.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    WAREHOUSE_REPOSITORY,
    type WarehouseRepositoryPort,
} from '../../domain/ports/warehouse.repository.js';
import type { CreateWarehouseDto } from '../dtos/warehouse.dtos.js';

@Injectable()
export class CreateWarehouseUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
    ) { }

    async execute(dto: CreateWarehouseDto): Promise<Result<{ id: string }>> {
        const existing = await this.warehouses.findByCode(dto.code);
        if (existing) {
            return Err(
                new DomainError(
                    ErrorCode.WAREHOUSE_CODE_TAKEN,
                    `Warehouse code "${dto.code}" is already in use`,
                ),
            );
        }
        const w = await this.warehouses.create(dto);
        return Ok({ id: w.id });
    }
}