// src/modules/warehouse/application/use-cases/delete-warehouse.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    WAREHOUSE_REPOSITORY,
    type WarehouseRepositoryPort,
} from '../../domain/ports/warehouse.repository.js';

@Injectable()
export class DeleteWarehouseUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<void>> {
        const w = await this.warehouses.findById(id);
        if (!w) {
            return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Warehouse not found'));
        }

        const [invCount, movCount] = await Promise.all([
            this.warehouses.countActiveInventory(id),
            this.warehouses.countMovements(id),
        ]);

        if (invCount > 0 || movCount > 0) {
            return Err(
                new DomainError(
                    ErrorCode.WAREHOUSE_HAS_INVENTORY,
                    `Cannot delete warehouse: ${invCount} inventory item(s) and ${movCount} movement(s) reference it. Deactivate it instead.`,
                ),
            );
        }

        await this.warehouses.delete(id);
        return Ok(undefined);
    }
}