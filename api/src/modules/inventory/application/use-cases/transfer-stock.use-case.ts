// src/modules/inventory/application/use-cases/transfer-stock.use-case.ts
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
import type { TransferDto } from '../dtos/inventory.dtos.js';

export interface TransferResult {
    transferGroup: string;
    outMovementId: string;
    inMovementId: string;
    sourceNewQuantity: number;
    destinationNewQuantity: number;
}

@Injectable()
export class TransferStockUseCase {
    constructor(
        @Inject(INVENTORY_REPOSITORY) private readonly inventories: InventoryRepositoryPort,
        @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movements: StockMovementRepositoryPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
    ) { }

    async execute(dto: TransferDto, userId: string): Promise<Result<TransferResult>> {
        const fromLocationId = dto.fromLocationId ?? null;
        const toLocationId = dto.toLocationId ?? null;
        const transferGroup = randomUUID();

        return this.prisma.tenantTransaction(async () => {
            const variant = await this.prisma.productVariant.findFirst({
                where: { id: dto.variantId },
            });
            if (!variant) {
                return Err(new DomainError(ErrorCode.VARIANT_NOT_FOUND, 'Variant not found'));
            }

            // Source
            const fromWarehouse = await this.prisma.warehouse.findFirst({
                where: { id: dto.fromWarehouseId },
            });
            if (!fromWarehouse) {
                return Err(new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Source warehouse not found'));
            }

            // Destination
            const toWarehouse = await this.prisma.warehouse.findFirst({
                where: { id: dto.toWarehouseId },
            });
            if (!toWarehouse) {
                return Err(
                    new DomainError(ErrorCode.WAREHOUSE_NOT_FOUND, 'Destination warehouse not found'),
                );
            }

            // Locations (if provided)
            if (fromLocationId) {
                const loc = await this.prisma.location.findFirst({
                    where: { id: fromLocationId, warehouseId: dto.fromWarehouseId },
                });
                if (!loc) {
                    return Err(
                        new DomainError(ErrorCode.LOCATION_NOT_FOUND, 'Source location not found'),
                    );
                }
            }
            if (toLocationId) {
                const loc = await this.prisma.location.findFirst({
                    where: { id: toLocationId, warehouseId: dto.toWarehouseId },
                });
                if (!loc) {
                    return Err(
                        new DomainError(ErrorCode.LOCATION_NOT_FOUND, 'Destination location not found'),
                    );
                }
            }

            // Source must have enough
            const source = await this.inventories.findOne(
                dto.variantId,
                dto.fromWarehouseId,
                fromLocationId,
            );
            if (!source) {
                return Err(
                    new DomainError(ErrorCode.INSUFFICIENT_STOCK, 'No inventory row at source location'),
                );
            }

            const sourceUpdated = await this.inventories.tryDecrement(source.id, dto.quantity);
            if (!sourceUpdated) {
                return Err(
                    new DomainError(
                        ErrorCode.INSUFFICIENT_STOCK,
                        `Insufficient stock at source: available ${source.quantity}, requested ${dto.quantity}`,
                    ),
                );
            }

            const destination = await this.inventories.incrementOrCreate({
                variantId: dto.variantId,
                warehouseId: dto.toWarehouseId,
                locationId: toLocationId,
                amount: dto.quantity,
            });

            // Two movements with shared transferGroup
            const outMovement = await this.movements.create({
                variantId: dto.variantId,
                warehouseId: dto.fromWarehouseId,
                locationId: fromLocationId,
                type: 'TRANSFER',
                reason: 'TRANSFER',
                quantity: dto.quantity,
                transferGroup,
                note: dto.note ?? null,
                createdById: userId,
            });
            // Note: type is TRANSFER but direction is implicitly OUT here.
            // We distinguish by (transferGroup, warehouseId) pair.

            const inMovement = await this.movements.create({
                variantId: dto.variantId,
                warehouseId: dto.toWarehouseId,
                locationId: toLocationId,
                type: 'TRANSFER',
                reason: 'TRANSFER',
                quantity: dto.quantity,
                transferGroup,
                note: dto.note ?? null,
                createdById: userId,
            });

            return Ok({
                transferGroup,
                outMovementId: outMovement.id,
                inMovementId: inMovement.id,
                sourceNewQuantity: sourceUpdated.quantity,
                destinationNewQuantity: destination.quantity,
            });
        });
    }
}