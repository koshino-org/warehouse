// src/modules/unit/unit.module.ts
import { Module } from '@nestjs/common';
import { UnitController } from './presentation/unit.controller.js';
import { CreateUnitUseCase } from './application/use-cases/create-unit.use-case.js';
import { ListUnitsUseCase } from './application/use-cases/list-units.use-case.js';
import { UpdateUnitUseCase } from './application/use-cases/update-unit.use-case.js';
import { DeleteUnitUseCase } from './application/use-cases/delete-unit.use-case.js';
import { PrismaUnitRepository } from './infrastructure/prisma-unit.repository.js';
import { UNIT_REPOSITORY } from './domain/ports/unit.repository.js';

@Module({
    controllers: [UnitController],
    providers: [
        CreateUnitUseCase,
        ListUnitsUseCase,
        UpdateUnitUseCase,
        DeleteUnitUseCase,
        { provide: UNIT_REPOSITORY, useClass: PrismaUnitRepository },
    ],
    exports: [UNIT_REPOSITORY],
})
export class UnitModule { }