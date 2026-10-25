// src/modules/product/application/use-cases/remove-image.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PRODUCT_REPOSITORY,
    type ProductRepositoryPort,
} from '../../domain/ports/product.repository.js';

@Injectable()
export class RemoveImageUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
    ) { }

    async execute(productId: string, imageId: string): Promise<Result<void>> {
        const product = await this.products.findBasicById(productId);
        if (!product) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Product not found'));
        }

        await this.products.removeImage(productId, imageId);
        return Ok(undefined);
    }
}