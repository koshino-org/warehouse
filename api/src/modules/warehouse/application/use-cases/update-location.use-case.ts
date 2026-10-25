// src/modules/warehouse/application/use-cases/update-location.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    LOCATION_REPOSITORY,
    type LocationRepositoryPort,
} from '../../domain/ports/location.repository.js';
import type { UpdateLocationDto } from '../dtos/warehouse.dtos.js';

@Injectable()
export class UpdateLocationUseCase {
    constructor(
        @Inject(LOCATION_REPOSITORY) private readonly locations: LocationRepositoryPort,
    ) { }

    async execute(id: string, dto: UpdateLocationDto): Promise<Result<void>> {
        const l = await this.locations.findById(id);
        if (!l) {
            return Err(new DomainError(ErrorCode.LOCATION_NOT_FOUND, 'Location not found'));
        }
        await this.locations.update(id, {
            name: dto.name === null ? undefined : dto.name,
            isActive: dto.isActive,
        });
        return Ok(undefined);
    }
}