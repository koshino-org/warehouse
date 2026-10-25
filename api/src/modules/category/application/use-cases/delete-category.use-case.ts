// src/modules/category/application/use-cases/delete-category.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    CATEGORY_REPOSITORY,
    type CategoryRepositoryPort,
} from '../../domain/ports/category.repository.js';

@Injectable()
export class DeleteCategoryUseCase {
    constructor(
        @Inject(CATEGORY_REPOSITORY) private readonly categories: CategoryRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<void>> {
        const c = await this.categories.findById(id);
        if (!c) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Category not found'));
        }

        const [childCount, productCount] = await Promise.all([
            this.categories.countChildren(id),
            this.categories.countProducts(id),
        ]);
        if (childCount > 0 || productCount > 0) {
            return Err(new DomainError(
                ErrorCode.CATEGORY_HAS_DEPENDENCIES,
                `Cannot delete category: ${childCount} sub-categor(ies) and ${productCount} product(s) reference it.`,
            ));
        }
        await this.categories.delete(id);
        return Ok(undefined);
    }
}