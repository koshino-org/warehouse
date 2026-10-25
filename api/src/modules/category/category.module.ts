// src/modules/category/category.module.ts
import { Module } from '@nestjs/common';
import { CategoryController } from './presentation/category.controller.js';
import { CreateCategoryUseCase } from './application/use-cases/create-category.use-case.js';
import { ListCategoriesUseCase } from './application/use-cases/list-categories.use-case.js';
import { UpdateCategoryUseCase } from './application/use-cases/update-category.use-case.js';
import { DeleteCategoryUseCase } from './application/use-cases/delete-category.use-case.js';
import { PrismaCategoryRepository } from './infrastructure/prisma-category.repository.js';
import { CATEGORY_REPOSITORY } from './domain/ports/category.repository.js';

@Module({
    controllers: [CategoryController],
    providers: [
        CreateCategoryUseCase,
        ListCategoriesUseCase,
        UpdateCategoryUseCase,
        DeleteCategoryUseCase,
        { provide: CATEGORY_REPOSITORY, useClass: PrismaCategoryRepository },
    ],
    exports: [CATEGORY_REPOSITORY],
})
export class CategoryModule { }