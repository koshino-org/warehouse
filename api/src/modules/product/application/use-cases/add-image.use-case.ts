// src/modules/product/application/use-cases/add-image.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PRODUCT_REPOSITORY,
    type ProductRepositoryPort,
} from '../../domain/ports/product.repository.js';
import type { ImageInputDto } from '../dtos/product.dtos.js';

@Injectable()
export class AddImageUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
    ) { }

    async execute(productId: string, dto: ImageInputDto): Promise<Result<{ id: string }>> {
        const product = await this.products.findBasicById(productId);
        if (!product) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Product not found'));
        }

        const img = await this.products.addImage(productId, {
            url: dto.url,
            alt: dto.alt,
            position: dto.position,
        });
        return Ok({ id: img.id });
    }
}