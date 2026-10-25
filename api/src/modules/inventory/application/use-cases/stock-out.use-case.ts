// src/modules/inventory/application/use-cases/stock-out.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';
import {
    INVENTORY_REPOSITORY,
    type InventoryRepositoryPort,
} from '../../domain/ports/inventory.repository.js';
import {
    STOCK_MOVEMENT_REPOSITORY,
    type StockMovementRepositoryPort,
} from '../../domain/ports/stock-movement.repository.js';
import type { StockOutDto } from '../dtos/inventory.dtos.js';

export interface StockOutResult {
    movementId: string;
    inventoryId: string;
    newQuantity: number;
}

@Injectable()
export class StockOutUseCase {
    constructor(
        @Inject(INVENTORY_REPOSITORY) private readonly inventories: InventoryRepositoryPort,
        @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movements: StockMovementRepositoryPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
    ) { }

    async execute(dto: StockOutDto, userId: string): Promise<Result<StockOutResult>> {
        const locationId = dto.locationId ?? null;

        return this.prisma.tenantTransaction(async () => {
            const variant = await this.prisma.productVariant.findFirst({
                where: { id: dto.variantId },
            });
            if (!variant) {
                return Err(new DomainError(ErrorCode.VARIANT_NOT_FOUND, 'Variant not found'));
            }

            const warehouse = await this.prisma.warehouse.findFirst({
                where: { id: dto.warehouseId },
            });
            if (!warehouse) {
                return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Warehouse not found'));
            }

            const inventory = await this.inventories.findOne(
                dto.variantId,
                dto.warehouseId,
                locationId,
            );
            if (!inventory) {
                return Err(
                    new DomainError(ErrorCode.INSUFFICIENT_STOCK, 'No inventory row for this location'),
                );
            }

            // Atomic: only if quantity >= requested. This prevents race-condition oversell.
            const updated = await this.inventories.tryDecrement(inventory.id, dto.quantity);
            if (!updated) {
                return Err(
                    new DomainError(
                        ErrorCode.INSUFFICIENT_STOCK,
                        `Insufficient stock: available ${inventory.quantity}, requested ${dto.quantity}`,
                    ),
                );
            }

            const movement = await this.movements.create({
                variantId: dto.variantId,
                warehouseId: dto.warehouseId,
                locationId,
                type: 'OUT',
                reason: dto.reason,
                quantity: dto.quantity,
                note: dto.note ?? null,
                createdById: userId,
            });

            return Ok({
                movementId: movement.id,
                inventoryId: updated.id,
                newQuantity: updated.quantity,
            });
        });
    }
}