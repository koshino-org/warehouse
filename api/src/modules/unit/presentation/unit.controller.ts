// src/modules/unit/presentation/unit.controller.ts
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
} from '@nestjs/common';
import { ZodValidationPipe } from '../../../core/shared/pipes/zod-validation.pipe.js';
import { TenantScoped } from '../../../core/shared/decorators/tenant-scoped.decorator.js';
import { Roles } from '../../../core/shared/decorators/roles.decorator.js';
import { unwrap } from '../../../core/shared/utils/unwrap.js';
import { CreateUnitUseCase } from '../application/use-cases/create-unit.use-case.js';
import { ListUnitsUseCase } from '../application/use-cases/list-units.use-case.js';
import { UpdateUnitUseCase } from '../application/use-cases/update-unit.use-case.js';
import { DeleteUnitUseCase } from '../application/use-cases/delete-unit.use-case.js';
import {
    CreateUnitSchema,
    UpdateUnitSchema,
    type CreateUnitDto,
    type UpdateUnitDto,
} from '../application/dtos/unit.dtos.js';

@TenantScoped()
@Controller('units')
export class UnitController {
    constructor(
        @Inject(CreateUnitUseCase) private readonly createUnit: CreateUnitUseCase,
        @Inject(ListUnitsUseCase) private readonly listUnits: ListUnitsUseCase,
        @Inject(UpdateUnitUseCase) private readonly updateUnit: UpdateUnitUseCase,
        @Inject(DeleteUnitUseCase) private readonly deleteUnit: DeleteUnitUseCase,
    ) { }

    @Get()
    async list() {
        return unwrap(await this.listUnits.execute());
    }

    @Post()
    @Roles('MANAGER')
    async create(
        @Body(new ZodValidationPipe(CreateUnitSchema)) dto: CreateUnitDto,
    ) {
        return unwrap(await this.createUnit.execute(dto));
    }

    @Patch(':id')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateUnitSchema)) dto: UpdateUnitDto,
    ) {
        unwrap(await this.updateUnit.execute(id, dto));
    }

    @Delete(':id')
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string) {
        unwrap(await this.deleteUnit.execute(id));
    }
}