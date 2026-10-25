// src/modules/category/application/use-cases/create-category.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    CATEGORY_REPOSITORY,
    type CategoryRepositoryPort,
} from '../../domain/ports/category.repository.js';
import type { CreateCategoryDto } from '../dtos/category.dtos.js';

@Injectable()
export class CreateCategoryUseCase {
    constructor(
        @Inject(CATEGORY_REPOSITORY) private readonly categories: CategoryRepositoryPort,
    ) { }

    async execute(dto: CreateCategoryDto): Promise<Result<{ id: string }>> {

        if (dto.parentId) {
            const parent = await this.categories.findById(dto.parentId);
            if (!parent) {
                return Err(
                    new DomainError(
                        ErrorCode.NOT_FOUND,
                        'Parent category not found in this tenant',
                    ),
                );
            }
        }

        const existing = await this.categories.findBySlug(dto.slug);
        if (existing) {
            return Err(
                new DomainError(
                    ErrorCode.CATEGORY_SLUG_TAKEN,
                    `Category with slug "${dto.slug}" already exists`,
                ),
            );
        }

        const c = await this.categories.create(dto);
        return Ok({ id: c.id, restored: false });

    }
}