// src/modules/product/product.module.ts
import { Module } from '@nestjs/common';
import { ProductController } from './presentation/product.controller.js';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case.js';
import { ListProductsUseCase } from './application/use-cases/list-products.use-case.js';
import { GetProductUseCase } from './application/use-cases/get-product.use-case.js';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case.js';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case.js';
import { CreateVariantUseCase } from './application/use-cases/create-variant.use-case.js';
import { UpdateVariantUseCase } from './application/use-cases/update-variant.use-case.js';
import { DeleteVariantUseCase } from './application/use-cases/delete-variant.use-case.js';
import { PrismaProductRepository } from './infrastructure/prisma-product.repository.js';
import { PrismaVariantRepository } from './infrastructure/prisma-variant.repository.js';
import { PRODUCT_REPOSITORY } from './domain/ports/product.repository.js';
import { VARIANT_REPOSITORY } from './domain/ports/variant.repository.js';
import { CategoryModule } from '../category/category.module.js';
import { UnitModule } from '../unit/unit.module.js';
import { AddImageUseCase } from './application/use-cases/add-image.use-case.js';
import { RemoveImageUseCase } from './application/use-cases/remove-image.use-case.js';

@Module({
    imports: [CategoryModule, UnitModule],  // برای تزریق category/unit repos
    controllers: [ProductController],
    providers: [
        // Use cases
        CreateProductUseCase,
        ListProductsUseCase,
        GetProductUseCase,
        UpdateProductUseCase,
        DeleteProductUseCase,
        CreateVariantUseCase,
        UpdateVariantUseCase,
        DeleteVariantUseCase,
        AddImageUseCase,
        RemoveImageUseCase,

        // Repositories
        { provide: PRODUCT_REPOSITORY, useClass: PrismaProductRepository },
        { provide: VARIANT_REPOSITORY, useClass: PrismaVariantRepository },
    ],
    exports: [PRODUCT_REPOSITORY, VARIANT_REPOSITORY],
})
export class ProductModule { }