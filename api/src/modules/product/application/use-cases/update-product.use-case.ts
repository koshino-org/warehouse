// src/modules/product/application/use-cases/update-product.use-case.ts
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
import type { UpdateProductDto } from '../dtos/product.dtos.js';

@Injectable()
export class UpdateProductUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
        @Inject(CATEGORY_REPOSITORY) private readonly categories: CategoryRepositoryPort,
        @Inject(UNIT_REPOSITORY) private readonly units: UnitRepositoryPort,
    ) { }

    async execute(id: string, dto: UpdateProductDto): Promise<Result<void>> {
        const existing = await this.products.findBasicById(id);
        if (!existing) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Product not found'));
        }

        if (dto.slug && dto.slug !== existing.slug) {
            const conflict = await this.products.findBySlug(dto.slug);
            if (conflict) {
                return Err(
                    new DomainError(ErrorCode.CONFLICT, `Product slug "${dto.slug}" already exists`),
                );
            }
        }

        if (dto.categoryId) {
            const cat = await this.categories.findById(dto.categoryId);
            if (!cat) {
                return Err(new DomainError(ErrorCode.NOT_FOUND, 'Category not found in this tenant'));
            }
        }

        if (dto.unitId) {
            const unit = await this.units.findById(dto.unitId);
            if (!unit) {
                return Err(new DomainError(ErrorCode.NOT_FOUND, 'Unit not found in this tenant'));
            }
        }

        await this.products.update(id, {
            name: dto.name,
            slug: dto.slug,
            description: dto.description,
            brand: dto.brand,
            categoryId: dto.categoryId,
            unitId: dto.unitId,
            isActive: dto.isActive,
        });
        return Ok(undefined);
    }
}