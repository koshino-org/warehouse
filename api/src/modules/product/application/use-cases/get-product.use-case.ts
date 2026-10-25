// src/modules/product/application/use-cases/get-product.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PRODUCT_REPOSITORY,
    type ProductRepositoryPort,
    type ProductWithRelations,
} from '../../domain/ports/product.repository.js';

@Injectable()
export class GetProductUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<ProductWithRelations>> {
        const p = await this.products.findById(id);
        if (!p) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Product not found'));
        }
        return Ok(p);
    }
}