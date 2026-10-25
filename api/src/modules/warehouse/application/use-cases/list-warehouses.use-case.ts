// src/modules/warehouse/application/use-cases/list-warehouses.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    WAREHOUSE_REPOSITORY,
    type WarehouseRepositoryPort,
} from '../../domain/ports/warehouse.repository.js';
import type { ListWarehousesDto } from '../dtos/warehouse.dtos.js';

export interface WarehouseListItem {
    id: string;
    code: string;
    name: string;
    address: string | null;
    isActive: boolean;
    createdAt: Date;
}

@Injectable()
export class ListWarehousesUseCase {
    constructor(
        @Inject(WAREHOUSE_REPOSITORY) private readonly warehouses: WarehouseRepositoryPort,
    ) { }

    async execute(dto: ListWarehousesDto): Promise<
        Result<{
            items: WarehouseListItem[];
            meta: { page: number; limit: number; total: number; totalPages: number };
        }>
    > {
        const { items, total } = await this.warehouses.list({
            search: dto.search,
            isActive: dto.isActive,
            skip: (dto.page - 1) * dto.limit,
            take: dto.limit,
        });

        return Ok({
            items: items.map((w) => ({
                id: w.id,
                code: w.code,
                name: w.name,
                address: w.address,
                isActive: w.isActive,
                createdAt: w.createdAt,
            })),
            meta: {
                page: dto.page,
                limit: dto.limit,
                total,
                totalPages: Math.ceil(total / dto.limit),
            },
        });
    }
}