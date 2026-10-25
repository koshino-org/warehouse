// src/modules/product/application/use-cases/delete-variant.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    VARIANT_REPOSITORY,
    type VariantRepositoryPort,
} from '../../domain/ports/variant.repository.js';

@Injectable()
export class DeleteVariantUseCase {
    constructor(
        @Inject(VARIANT_REPOSITORY) private readonly variants: VariantRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<void>> {
        const v = await this.variants.findById(id);
        if (!v) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Variant not found'));
        }

        const [invCount, movCount] = await Promise.all([
            this.variants.countActiveInventory(id),
            this.variants.countMovements(id),
        ]);
        if (invCount > 0 || movCount > 0) {
            return Err(new DomainError(
                ErrorCode.VARIANT_HAS_DEPENDENCIES,
                `Cannot delete variant: ${invCount} inventory row(s) and ${movCount} movement(s) exist. Deactivate it instead.`,
            ));
        }
        await this.variants.delete(id);
        return Ok(undefined);
    }
}