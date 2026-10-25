// src/modules/product/application/use-cases/create-variant.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PRODUCT_REPOSITORY,
    type ProductRepositoryPort,
} from '../../domain/ports/product.repository.js';
import {
    VARIANT_REPOSITORY,
    type VariantRepositoryPort,
} from '../../domain/ports/variant.repository.js';
import type { CreateVariantDto } from '../dtos/product.dtos.js';

@Injectable()
export class CreateVariantUseCase {
    constructor(
        @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
        @Inject(VARIANT_REPOSITORY) private readonly variants: VariantRepositoryPort,
    ) { }

    async execute(
        productId: string,
        dto: CreateVariantDto,
    ): Promise<Result<{ id: string }>> {
        const product = await this.products.findBasicById(productId);
        if (!product) {
            return Err(new DomainError(ErrorCode.PRODUCT_NOT_FOUND, 'Product not found'));
        }

        const existing = await this.variants.findBySku(dto.sku);

        if (existing) {
            return Err(
                new DomainError(ErrorCode.SKU_ALREADY_EXISTS, `SKU "${dto.sku}" already exists`),
            );
        }

        // barcode check برای create معمولی (بدون تغییر)
        if (dto.barcode) {
            const barcodeConflict = await this.variants.findByBarcode(dto.barcode);
            if (barcodeConflict) {
                return Err(
                    new DomainError(
                        ErrorCode.BARCODE_ALREADY_EXIST,
                        `Barcode "${dto.barcode}" already exists`,
                    ),
                );
            }
        }

        const v = await this.variants.create({ productId, ...dto });
        return Ok({ id: v.id, restored: false });
    }
}