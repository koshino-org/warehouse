// src/modules/category/application/use-cases/update-category.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    CATEGORY_REPOSITORY,
    type CategoryRepositoryPort,
} from '../../domain/ports/category.repository.js';
import type { UpdateCategoryDto } from '../dtos/category.dtos.js';

@Injectable()
export class UpdateCategoryUseCase {
    constructor(
        @Inject(CATEGORY_REPOSITORY) private readonly categories: CategoryRepositoryPort,
    ) { }

    async execute(id: string, dto: UpdateCategoryDto): Promise<Result<void>> {
        const existing = await this.categories.findById(id);
        if (!existing) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Category not found'));
        }

        if (dto.slug && dto.slug !== existing.slug) {
            const conflict = await this.categories.findBySlug(dto.slug);
            if (conflict) {
                return Err(
                    new DomainError(
                        ErrorCode.CONFLICT,
                        `Category with slug "${dto.slug}" already exists`,
                    ),
                );
            }
        }

        // تغییر parent → چک‌های چرخه و وجود
        if (dto.parentId !== undefined && dto.parentId !== null) {
            if (dto.parentId === id) {
                return Err(
                    new DomainError(ErrorCode.CONFLICT, 'Category cannot be its own parent'),
                );
            }

            const newParent = await this.categories.findById(dto.parentId);
            if (!newParent) {
                return Err(
                    new DomainError(
                        ErrorCode.NOT_FOUND,
                        'Parent category not found in this tenant',
                    ),
                );
            }

            // چک چرخه: آیا `id` جزء اجدادِ parent جدید هست؟
            const parentAncestors = await this.categories.findAncestors(dto.parentId);
            if (parentAncestors.some((a) => a.id === id)) {
                return Err(
                    new DomainError(
                        ErrorCode.CONFLICT,
                        'Cannot set parent: would create a cycle',
                    ),
                );
            }
        }

        await this.categories.update(id, {
            name: dto.name,
            slug: dto.slug,
            parentId: dto.parentId,   // undefined = بدون تغییر، null = تبدیل به root
        });
        return Ok(undefined);
    }
}