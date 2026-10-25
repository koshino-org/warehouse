// src/modules/warehouse/application/use-cases/delete-location.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    LOCATION_REPOSITORY,
    type LocationRepositoryPort,
} from '../../domain/ports/location.repository.js';

@Injectable()
export class DeleteLocationUseCase {
    constructor(
        @Inject(LOCATION_REPOSITORY) private readonly locations: LocationRepositoryPort,
    ) { }

    async execute(id: string): Promise<Result<void>> {
        const l = await this.locations.findById(id);
        if (!l) {
            return Err(new DomainError(ErrorCode.LOCATION_NOT_FOUND, 'Location not found'));
        }

        const [invCount, movCount] = await Promise.all([
            this.locations.countActiveInventory(id),
            this.locations.countMovements(id),
        ]);
        if (invCount > 0 || movCount > 0) {
            return Err(new DomainError(
                ErrorCode.LOCATION_HAS_INVENTORY,
                `Cannot delete location: ${invCount} inventory item(s) and ${movCount} movement(s) reference it. Deactivate it instead.`,
            ));
        }
        await this.locations.delete(id);
        return Ok(undefined);
    }
}