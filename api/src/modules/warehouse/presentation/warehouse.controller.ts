// src/modules/warehouse/presentation/warehouse.controller.ts
import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Param,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../../../core/shared/pipes/zod-validation.pipe.js';
import { TenantScoped } from '../../../core/shared/decorators/tenant-scoped.decorator.js';
import { Roles } from '../../../core/shared/decorators/roles.decorator.js';
import { unwrap } from '../../../core/shared/utils/unwrap.js';
import { CreateWarehouseUseCase } from '../application/use-cases/create-warehouse.use-case.js';
import { ListWarehousesUseCase } from '../application/use-cases/list-warehouses.use-case.js';
import { GetWarehouseUseCase } from '../application/use-cases/get-warehouse.use-case.js';
import { UpdateWarehouseUseCase } from '../application/use-cases/update-warehouse.use-case.js';
import { DeleteWarehouseUseCase } from '../application/use-cases/delete-warehouse.use-case.js';
import { CreateLocationUseCase } from '../application/use-cases/create-location.use-case.js';
import { ListLocationsUseCase } from '../application/use-cases/list-locations.use-case.js';
import { UpdateLocationUseCase } from '../application/use-cases/update-location.use-case.js';
import { DeleteLocationUseCase } from '../application/use-cases/delete-location.use-case.js';
import {
    CreateLocationSchema,
    CreateWarehouseSchema,
    ListWarehousesSchema,
    UpdateLocationSchema,
    UpdateWarehouseSchema,
    type CreateLocationDto,
    type CreateWarehouseDto,
    type ListWarehousesDto,
    type UpdateLocationDto,
    type UpdateWarehouseDto,
} from '../application/dtos/warehouse.dtos.js';

@TenantScoped()
@Controller('warehouses')
export class WarehouseController {
    constructor(
        @Inject(CreateWarehouseUseCase) private readonly createWarehouse: CreateWarehouseUseCase,
        @Inject(ListWarehousesUseCase) private readonly listWarehouses: ListWarehousesUseCase,
        @Inject(GetWarehouseUseCase) private readonly getWarehouse: GetWarehouseUseCase,
        @Inject(UpdateWarehouseUseCase) private readonly updateWarehouse: UpdateWarehouseUseCase,
        @Inject(DeleteWarehouseUseCase) private readonly deleteWarehouse: DeleteWarehouseUseCase,
        @Inject(CreateLocationUseCase) private readonly createLocation: CreateLocationUseCase,
        @Inject(ListLocationsUseCase) private readonly listLocations: ListLocationsUseCase,
        @Inject(UpdateLocationUseCase) private readonly updateLocation: UpdateLocationUseCase,
        @Inject(DeleteLocationUseCase) private readonly deleteLocation: DeleteLocationUseCase,
    ) { }

    // ---------- Warehouses ----------

    @Post()
    @Roles('MANAGER')
    async create(
        @Body(new ZodValidationPipe(CreateWarehouseSchema)) dto: CreateWarehouseDto,
    ) {
        return unwrap(await this.createWarehouse.execute(dto));
    }

    @Get()
    async list(
        @Query(new ZodValidationPipe(ListWarehousesSchema)) q: ListWarehousesDto,
    ) {
        return unwrap(await this.listWarehouses.execute(q));
    }

    @Get(':id')
    async get(@Param('id') id: string) {
        return unwrap(await this.getWarehouse.execute(id));
    }

    @Patch(':id')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateWarehouseSchema)) dto: UpdateWarehouseDto,
    ) {
        unwrap(await this.updateWarehouse.execute(id, dto));
    }

    @Delete(':id')
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string) {
        unwrap(await this.deleteWarehouse.execute(id));
    }

    // ---------- Locations ----------

    @Post(':warehouseId/locations')
    @Roles('MANAGER')
    async createLoc(
        @Param('warehouseId') warehouseId: string,
        @Body(new ZodValidationPipe(CreateLocationSchema)) dto: CreateLocationDto,
    ) {
        return unwrap(await this.createLocation.execute(warehouseId, dto));
    }

    @Get(':warehouseId/locations')
    async listLocs(@Param('warehouseId') warehouseId: string) {
        return unwrap(await this.listLocations.execute(warehouseId));
    }

    @Patch('locations/:locationId')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async updateLoc(
        @Param('locationId') locationId: string,
        @Body(new ZodValidationPipe(UpdateLocationSchema)) dto: UpdateLocationDto,
    ) {
        unwrap(await this.updateLocation.execute(locationId, dto));
    }

    @Delete('locations/:locationId')
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    async removeLoc(@Param('locationId') locationId: string) {
        unwrap(await this.deleteLocation.execute(locationId));
    }
}