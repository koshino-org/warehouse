// src/modules/product/application/use-cases/delete-product.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PRODUCT_REPOSITORY,
    type ProductRepositoryPort,
} from '../../domain/ports/product.repository.js';

@Injectable()
export class DeleteProductUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<void>> {
        const p = await this.products.findBasicById(id);
        if (!p) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Product not found'));
        }

        const [invCount, movCount] = await Promise.all([
            this.products.countInventoryForProduct(id),
            this.products.countMovementsForProduct(id),
        ]);
        if (invCount > 0 || movCount > 0) {
            return Err(new DomainError(
                ErrorCode.PRODUCT_HAS_DEPENDENCIES,
                `Cannot delete product: ${invCount} inventory item(s) and ${movCount} movement(s) exist. Deactivate it instead.`,
            ));
        }
        await this.products.delete(id);
        return Ok(undefined);
    }
}