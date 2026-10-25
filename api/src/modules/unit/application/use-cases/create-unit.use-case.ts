// src/modules/unit/application/use-cases/create-unit.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    UNIT_REPOSITORY,
    type UnitRepositoryPort,
} from '../../domain/ports/unit.repository.js';
import type { CreateUnitDto } from '../dtos/unit.dtos.js';

@Injectable()
export class CreateUnitUseCase {
    constructor(
        @Inject(UNIT_REPOSITORY) private readonly units: UnitRepositoryPort,
    ) { }

    async execute(dto: CreateUnitDto): Promise<Result<{ id: string }>> {
        const existing = await this.units.findBySymbol(dto.symbol);
        if (existing) {
            return Err(
                new DomainError(
                    ErrorCode.CONFLICT,
                    `Unit with symbol "${dto.symbol}" already exists`,
                ),
            );
        }
        const u = await this.units.create(dto);
        return Ok({ id: u.id });
    }
}