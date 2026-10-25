// src/modules/unit/application/use-cases/delete-unit.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    UNIT_REPOSITORY,
    type UnitRepositoryPort,
} from '../../domain/ports/unit.repository.js';

@Injectable()
export class DeleteUnitUseCase {
    constructor(
        @Inject(UNIT_REPOSITORY) private readonly units: UnitRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<void>> {
        const u = await this.units.findById(id);
        if (!u) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Unit not found'));
        }

        const products = await this.units.countProducts(id);
        if (products > 0) {
            return Err(
                new DomainError(
                    ErrorCode.CONFLICT,
                    `Cannot delete unit: ${products} product(s) use it`,
                ),
            );
        }

        await this.units.delete(id);
        return Ok(undefined);
    }
}