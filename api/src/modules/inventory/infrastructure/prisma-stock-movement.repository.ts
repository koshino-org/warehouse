// src/modules/inventory/infrastructure/prisma-stock-movement.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma } from '../../../generated/prisma/client.js';
import type { StockMovement } from '../../../generated/prisma/client.js';
import type {
    CreateMovementInput,
    ListMovementsFilter,
    MovementListItem,
    StockMovementRepositoryPort,
} from '../domain/ports/stock-movement.repository.js';

const MOVEMENT_INCLUDE = {
    variant: {
        select: {
            id: true,
            sku: true,
            product: { select: { id: true, name: true } },
        },
    },
    warehouse: { select: { id: true, code: true, name: true } },
    location: { select: { id: true, code: true } },
    createdBy: { select: { id: true, email: true, fullName: true } },
};

@Injectable()
export class PrismaStockMovementRepository implements StockMovementRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    create(input: CreateMovementInput): Promise<StockMovement> {
        const data = {
            variantId: input.variantId,
            warehouseId: input.warehouseId,
            locationId: input.locationId,
            type: input.type,
            reason: input.reason,
            quantity: input.quantity,
            referenceType: input.referenceType ?? 'NONE',
            referenceId: input.referenceId ?? null,
            transferGroup: input.transferGroup ?? null,
            note: input.note ?? null,
            createdById: input.createdById,
        } as unknown as Prisma.StockMovementUncheckedCreateInput;

        return this.prisma.stockMovement.create({ data });
    }

    async createMany(inputs: CreateMovementInput[]): Promise<void> {
        if (inputs.length === 0) return;
        await this.prisma.stockMovement.createMany({
            data: inputs.map((input) => ({
                variantId: input.variantId,
                warehouseId: input.warehouseId,
                locationId: input.locationId,
                type: input.type,
                reason: input.reason,
                quantity: input.quantity,
                referenceType: input.referenceType ?? 'NONE',
                referenceId: input.referenceId ?? null,
                transferGroup: input.transferGroup ?? null,
                note: input.note ?? null,
                createdById: input.createdById,
            })) as unknown as Prisma.StockMovementCreateManyInput[],
        });
    }

    async list(
        filter: ListMovementsFilter,
    ): Promise<{ items: MovementListItem[]; total: number }> {
        const where: Prisma.StockMovementWhereInput = {
            ...(filter.variantId && { variantId: filter.variantId }),
            ...(filter.warehouseId && { warehouseId: filter.warehouseId }),
            ...(filter.type && { type: filter.type }),
            ...(filter.reason && { reason: filter.reason }),
            ...(filter.transferGroup && { transferGroup: filter.transferGroup }),
            ...(filter.fromDate || filter.toDate
                ? {
                    createdAt: {
                        ...(filter.fromDate && { gte: filter.fromDate }),
                        ...(filter.toDate && { lte: filter.toDate }),
                    },
                }
                : {}),
        };

        const [items, total] = await Promise.all([
            this.prisma.stockMovement.findMany({
                where,
                include: MOVEMENT_INCLUDE,
                orderBy: { createdAt: 'desc' },
                skip: filter.skip,
                take: filter.take,
            }),
            this.prisma.stockMovement.count({ where }),
        ]);

        return { items, total };
    }

    findByTransferGroup(transferGroup: string): Promise<StockMovement[]> {
        return this.prisma.stockMovement.findMany({
            where: { transferGroup },
            include: MOVEMENT_INCLUDE,
            orderBy: { createdAt: 'asc' },
        });
    }
}