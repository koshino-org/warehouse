// src/modules/product/application/use-cases/create-product.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PRODUCT_REPOSITORY,
    type ProductRepositoryPort,
} from '../../domain/ports/product.repository.js';
import {
    CATEGORY_REPOSITORY,
    type CategoryRepositoryPort,
} from '../../../category/domain/ports/category.repository.js';
import {
    UNIT_REPOSITORY,
    type UnitRepositoryPort,
} from '../../../unit/domain/ports/unit.repository.js';
import type { CreateProductDto } from '../dtos/product.dtos.js';

@Injectable()
export class CreateProductUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
        @Inject(CATEGORY_REPOSITORY) private readonly categories: CategoryRepositoryPort,
        @Inject(UNIT_REPOSITORY) private readonly units: UnitRepositoryPort,
    ) { }

    async execute(dto: CreateProductDto): Promise<Result<{ id: string }>> {
        const slugExists = await this.products.findBySlug(dto.slug);
        if (slugExists) {
            return Err(
                new DomainError(
                    ErrorCode.PRODUCT_SLUG_TAKEN,
                    `Product slug "${dto.slug}" already exists`,
                ),
            );
        }

        if (dto.categoryId) {
            const cat = await this.categories.findById(dto.categoryId);
            if (!cat) {
                return Err(
                    new DomainError(ErrorCode.CATEGORY_NOT_FOUND, 'Category not found in this tenant'),
                );
            }
        }

        if (dto.unitId) {
            const unit = await this.units.findById(dto.unitId);
            if (!unit) {
                return Err(
                    new DomainError(ErrorCode.UNIT_NOT_FOUND, 'Unit not found in this tenant'),
                );
            }
        }

        if (dto.variants && dto.variants.length > 0) {
            const skus = dto.variants.map((v) => v.sku);
            const duplicates = skus.filter((sku, i) => skus.indexOf(sku) !== i);
            if (duplicates.length > 0) {
                return Err(
                    new DomainError(
                        ErrorCode.DUPLICATE_SKU,
                        `Duplicate SKUs in payload: ${[...new Set(duplicates)].join(', ')}`,
                    ),
                );
            }

            const existing = await this.products.findExistingSkus(skus);
            if (existing.length > 0) {
                return Err(
                    new DomainError(
                        ErrorCode.SKU_ALREADY_EXISTS,
                        `SKUs already in use: ${existing.join(', ')}`,
                    ),
                );
            }
        }

        const product = await this.products.create(dto);
        return Ok({ id: product.id });
    }
}