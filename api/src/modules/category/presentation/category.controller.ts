// src/modules/category/presentation/category.controller.ts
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
import { CreateCategoryUseCase } from '../application/use-cases/create-category.use-case.js';
import { ListCategoriesUseCase } from '../application/use-cases/list-categories.use-case.js';
import { UpdateCategoryUseCase } from '../application/use-cases/update-category.use-case.js';
import { DeleteCategoryUseCase } from '../application/use-cases/delete-category.use-case.js';
import {
    CreateCategorySchema,
    UpdateCategorySchema,
    type CreateCategoryDto,
    type UpdateCategoryDto,
} from '../application/dtos/category.dtos.js';

@TenantScoped()
@Controller('categories')
export class CategoryController {
    constructor(
        @Inject(CreateCategoryUseCase) private readonly createCategory: CreateCategoryUseCase,
        @Inject(ListCategoriesUseCase) private readonly listCategories: ListCategoriesUseCase,
        @Inject(UpdateCategoryUseCase) private readonly updateCategory: UpdateCategoryUseCase,
        @Inject(DeleteCategoryUseCase) private readonly deleteCategory: DeleteCategoryUseCase,
    ) { }

    @Get()
    async list() {
        return unwrap(await this.listCategories.execute());
    }

    @Post()
    @Roles('MANAGER')
    async create(
        @Body(new ZodValidationPipe(CreateCategorySchema)) dto: CreateCategoryDto,
    ) {
        return unwrap(await this.createCategory.execute(dto));
    }

    @Patch(':id')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateCategorySchema)) dto: UpdateCategoryDto,
    ) {
        unwrap(await this.updateCategory.execute(id, dto));
    }

    @Delete(':id')
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string) {
        unwrap(await this.deleteCategory.execute(id));
    }
}