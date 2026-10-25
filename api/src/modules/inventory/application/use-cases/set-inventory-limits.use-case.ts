// src/modules/inventory/application/use-cases/set-inventory-limits.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    INVENTORY_REPOSITORY,
    type InventoryRepositoryPort,
} from '../../domain/ports/inventory.repository.js';
import type { SetLimitsDto } from '../dtos/inventory.dtos.js';

@Injectable()
export class SetInventoryLimitsUseCase {
    constructor(
        @Inject(INVENTORY_REPOSITORY) private readonly inventories: InventoryRepositoryPort,
    ) { }

    async execute(inventoryId: string, dto: SetLimitsDto): Promise<Result<void>> {
        if (
            dto.minStock !== undefined &&
            dto.maxStock !== undefined &&
            dto.maxStock !== null &&
            dto.maxStock < dto.minStock
        ) {
            return Err(new DomainError(ErrorCode.VALIDATION_ERROR, 'maxStock must be >= minStock'));
        }

        const updated = await this.inventories.setLimits(inventoryId, {
            minStock: dto.minStock,
            maxStock: dto.maxStock,
        });
        if (!updated) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Inventory not found'));
        }
        return Ok(undefined);
    }
}