// src/modules/inventory/application/use-cases/stock-in.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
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
import type { StockInDto } from '../dtos/inventory.dtos.js';

export interface StockInResult {
    movementId: string;
    inventoryId: string;
    newQuantity: number;
}

@Injectable()
export class StockInUseCase {
    constructor(
        @Inject(INVENTORY_REPOSITORY) private readonly inventories: InventoryRepositoryPort,
        @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movements: StockMovementRepositoryPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
    ) { }

    async execute(dto: StockInDto, userId: string): Promise<Result<StockInResult>> {
        const locationId = dto.locationId ?? null;

        return this.prisma.tenantTransaction(async () => {
            // Verify variant/warehouse/location belong to current tenant
            // (auto-filtered by extension — if cross-tenant, returns null → 404)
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

            if (locationId) {
                const location = await this.prisma.location.findFirst({
                    where: { id: locationId, warehouseId: dto.warehouseId },
                });
                if (!location) {
                    return Err(
                        new DomainError(ErrorCode.LOCATION_NOT_FOUND, 'Location not found in this warehouse'),
                    );
                }
            }

            const inventory = await this.inventories.incrementOrCreate({
                variantId: dto.variantId,
                warehouseId: dto.warehouseId,
                locationId,
                amount: dto.quantity,
            });

            const movement = await this.movements.create({
                variantId: dto.variantId,
                warehouseId: dto.warehouseId,
                locationId,
                type: 'IN',
                reason: dto.reason,
                quantity: dto.quantity,
                note: dto.note ?? null,
                createdById: userId,
            });

            return Ok({
                movementId: movement.id,
                inventoryId: inventory.id,
                newQuantity: inventory.quantity,
            });
        });
    }
}