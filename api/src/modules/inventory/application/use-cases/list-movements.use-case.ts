// src/modules/inventory/application/use-cases/list-movements.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    STOCK_MOVEMENT_REPOSITORY,
    type MovementListItem,
    type StockMovementRepositoryPort,
} from '../../domain/ports/stock-movement.repository.js';
import type { ListMovementsDto } from '../dtos/inventory.dtos.js';

@Injectable()
export class ListMovementsUseCase {
    constructor(
        @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movements: StockMovementRepositoryPort,
    ) { }

    async execute(dto: ListMovementsDto): Promise<
        Result<{
            items: MovementListItem[];
            meta: { page: number; limit: number; total: number; totalPages: number };
        }>
    > {
        const { items, total } = await this.movements.list({
            variantId: dto.variantId,
            warehouseId: dto.warehouseId,
            type: dto.type,
            reason: dto.reason,
            fromDate: dto.fromDate,
            toDate: dto.toDate,
            transferGroup: dto.transferGroup,
            skip: (dto.page - 1) * dto.limit,
            take: dto.limit,
        });

        return Ok({
            items,
            meta: {
                page: dto.page,
                limit: dto.limit,
                total,
                totalPages: Math.ceil(total / dto.limit),
            },
        });
    }
}