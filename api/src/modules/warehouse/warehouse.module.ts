// src/modules/warehouse/warehouse.module.ts
import { Module } from '@nestjs/common';
import { WarehouseController } from './presentation/warehouse.controller.js';
import { CreateWarehouseUseCase } from './application/use-cases/create-warehouse.use-case.js';
import { ListWarehousesUseCase } from './application/use-cases/list-warehouses.use-case.js';
import { GetWarehouseUseCase } from './application/use-cases/get-warehouse.use-case.js';
import { UpdateWarehouseUseCase } from './application/use-cases/update-warehouse.use-case.js';
import { DeleteWarehouseUseCase } from './application/use-cases/delete-warehouse.use-case.js';
import { CreateLocationUseCase } from './application/use-cases/create-location.use-case.js';
import { ListLocationsUseCase } from './application/use-cases/list-locations.use-case.js';
import { UpdateLocationUseCase } from './application/use-cases/update-location.use-case.js';
import { DeleteLocationUseCase } from './application/use-cases/delete-location.use-case.js';
import { PrismaWarehouseRepository } from './infrastructure/prisma-warehouse.repository.js';
import { PrismaLocationRepository } from './infrastructure/prisma-location.repository.js';
import { WAREHOUSE_REPOSITORY } from './domain/ports/warehouse.repository.js';
import { LOCATION_REPOSITORY } from './domain/ports/location.repository.js';

@Module({
    controllers: [WarehouseController],
    providers: [
        // Use cases
        CreateWarehouseUseCase,
        ListWarehousesUseCase,
        GetWarehouseUseCase,
        UpdateWarehouseUseCase,
        DeleteWarehouseUseCase,
        CreateLocationUseCase,
        ListLocationsUseCase,
        UpdateLocationUseCase,
        DeleteLocationUseCase,

        // Repositories
        { provide: WAREHOUSE_REPOSITORY, useClass: PrismaWarehouseRepository },
        { provide: LOCATION_REPOSITORY, useClass: PrismaLocationRepository },
    ],
    exports: [WAREHOUSE_REPOSITORY, LOCATION_REPOSITORY],
})
export class WarehouseModule { }