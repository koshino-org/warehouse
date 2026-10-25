// src/modules/product/application/use-cases/update-variant.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    VARIANT_REPOSITORY,
    type VariantRepositoryPort,
} from '../../domain/ports/variant.repository.js';
import type { UpdateVariantDto } from '../dtos/product.dtos.js';

@Injectable()
export class UpdateVariantUseCase {
    constructor(
        @Inject(VARIANT_REPOSITORY) private readonly variants: VariantRepositoryPort,
    ) { }

    async execute(id: string, dto: UpdateVariantDto): Promise<Result<void>> {
        const existing = await this.variants.findById(id);
        if (!existing) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Variant not found'));
        }

        if (dto.barcode && dto.barcode !== existing.barcode) {
            const conflict = await this.variants.findByBarcode(dto.barcode);
            if (conflict) {
                return Err(
                    new DomainError(
                        ErrorCode.CONFLICT,
                        `Barcode "${dto.barcode}" already exists`,
                    ),
                );
            }
        }

        await this.variants.update(id, {
            barcode: dto.barcode,
            name: dto.name,
            attributes: dto.attributes,
            costPrice: dto.costPrice,
            salePrice: dto.salePrice,
            isActive: dto.isActive,
        });
        return Ok(undefined);
    }
}