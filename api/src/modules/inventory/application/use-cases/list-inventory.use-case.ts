// src/modules/inventory/application/use-cases/list-inventory.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    INVENTORY_REPOSITORY,
    type InventoryListItem,
    type InventoryRepositoryPort,
} from '../../domain/ports/inventory.repository.js';
import type { ListInventoryDto } from '../dtos/inventory.dtos.js';

@Injectable()
export class ListInventoryUseCase {
    constructor(
        @Inject(INVENTORY_REPOSITORY) private readonly inventories: InventoryRepositoryPort,
    ) { }

    async execute(dto: ListInventoryDto): Promise<
        Result<{
            items: InventoryListItem[];
            meta: { page: number; limit: number; total: number; totalPages: number };
        }>
    > {
        const { items, total } = await this.inventories.list({
            search: dto.search,
            variantId: dto.variantId,
            warehouseId: dto.warehouseId,
            locationId: dto.locationId,
            lowStockOnly: dto.lowStockOnly,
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