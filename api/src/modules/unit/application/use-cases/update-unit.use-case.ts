// src/modules/unit/application/use-cases/update-unit.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    UNIT_REPOSITORY,
    type UnitRepositoryPort,
} from '../../domain/ports/unit.repository.js';
import type { UpdateUnitDto } from '../dtos/unit.dtos.js';

@Injectable()
export class UpdateUnitUseCase {
    constructor(
        @Inject(UNIT_REPOSITORY) private readonly units: UnitRepositoryPort,
    ) { }

    async execute(id: string, dto: UpdateUnitDto): Promise<Result<void>> {
        const u = await this.units.findById(id);
        if (!u) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Unit not found'));
        }

        if (dto.symbol && dto.symbol !== u.symbol) {
            const existing = await this.units.findBySymbol(dto.symbol);
            if (existing) {
                return Err(
                    new DomainError(
                        ErrorCode.CONFLICT,
                        `Unit with symbol "${dto.symbol}" already exists`,
                    ),
                );
            }
        }

        await this.units.update(id, dto);
        return Ok(undefined);
    }
}