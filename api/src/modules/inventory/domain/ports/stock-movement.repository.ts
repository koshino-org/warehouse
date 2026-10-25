// src/modules/inventory/domain/ports/stock-movement.repository.ts
import { Prisma, MovementReason, MovementType, ReferenceType } from '../../../../generated/prisma/client.js';
import type { StockMovement } from '../../../../generated/prisma/client.js';

export interface CreateMovementInput {
    variantId: string;
    warehouseId: string;
    locationId: string | null;
    type: MovementType;
    reason: MovementReason;
    quantity: number;
    referenceType?: ReferenceType;
    referenceId?: string | null;
    transferGroup?: string | null;
    note?: string | null;
    createdById: string;
}

export interface ListMovementsFilter {
    variantId?: string;
    warehouseId?: string;
    type?: MovementType;
    reason?: MovementReason;
    fromDate?: Date;
    toDate?: Date;
    transferGroup?: string;
    skip: number;
    take: number;
}

export type MovementListItem = Prisma.StockMovementGetPayload<{
    include: {
        variant: {
            select: {
                id: true;
                sku: true;
                product: { select: { id: true; name: true } };
            };
        };
        warehouse: { select: { id: true; code: true; name: true } };
        location: { select: { id: true; code: true } };
        createdBy: { select: { id: true; email: true; fullName: true } };
    };
}>;

export interface StockMovementRepositoryPort {
    create(input: CreateMovementInput): Promise<StockMovement>;
    createMany(inputs: CreateMovementInput[]): Promise<void>;
    list(filter: ListMovementsFilter): Promise<{ items: MovementListItem[]; total: number }>;
    findByTransferGroup(transferGroup: string): Promise<StockMovement[]>;
}

export const STOCK_MOVEMENT_REPOSITORY = Symbol('STOCK_MOVEMENT_REPOSITORY');