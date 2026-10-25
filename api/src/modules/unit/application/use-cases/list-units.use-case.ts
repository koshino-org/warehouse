// src/modules/unit/application/use-cases/list-units.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    UNIT_REPOSITORY,
    type UnitRepositoryPort,
} from '../../domain/ports/unit.repository.js';

export interface UnitItem {
    id: string;
    name: string;
    symbol: string;
}

@Injectable()
export class ListUnitsUseCase {
    constructor(
        @Inject(UNIT_REPOSITORY) private readonly units: UnitRepositoryPort,
    ) { }

    async execute(): Promise<Result<UnitItem[]>> {
        const rows = await this.units.list();
        return Ok(rows.map((u) => ({ id: u.id, name: u.name, symbol: u.symbol })));
    }
}