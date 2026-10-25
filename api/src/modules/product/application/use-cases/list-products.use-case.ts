// src/modules/product/application/use-cases/list-products.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    PRODUCT_REPOSITORY,
    type ProductListItem,
    type ProductRepositoryPort,
} from '../../domain/ports/product.repository.js';
import type { ListProductsDto } from '../dtos/product.dtos.js';

@Injectable()
export class ListProductsUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
    ) { }

    async execute(dto: ListProductsDto): Promise<
        Result<{
            items: ProductListItem[];
            meta: { page: number; limit: number; total: number; totalPages: number };
        }>
    > {
        const { items, total } = await this.products.list({
            search: dto.search,
            categoryId: dto.categoryId,
            unitId: dto.unitId,
            isActive: dto.isActive,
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