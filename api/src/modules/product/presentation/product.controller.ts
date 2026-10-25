// src/modules/product/presentation/product.controller.ts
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
import { CreateProductUseCase } from '../application/use-cases/create-product.use-case.js';
import { ListProductsUseCase } from '../application/use-cases/list-products.use-case.js';
import { GetProductUseCase } from '../application/use-cases/get-product.use-case.js';
import { UpdateProductUseCase } from '../application/use-cases/update-product.use-case.js';
import { DeleteProductUseCase } from '../application/use-cases/delete-product.use-case.js';
import { CreateVariantUseCase } from '../application/use-cases/create-variant.use-case.js';
import { UpdateVariantUseCase } from '../application/use-cases/update-variant.use-case.js';
import { DeleteVariantUseCase } from '../application/use-cases/delete-variant.use-case.js';
import {
    CreateProductSchema,
    CreateVariantSchema,
    ImageInputSchema,
    ListProductsSchema,
    UpdateProductSchema,
    UpdateVariantSchema,
    type CreateProductDto,
    type CreateVariantDto,
    type ListProductsDto,
    type UpdateProductDto,
    type UpdateVariantDto,
    type ImageInputDto,

} from '../application/dtos/product.dtos.js';
import { AddImageUseCase } from '../application/use-cases/add-image.use-case.js';
import { RemoveImageUseCase } from '../application/use-cases/remove-image.use-case.js';

@TenantScoped()
@Controller('products')
export class ProductController {
    constructor(
        @Inject(CreateProductUseCase) private readonly createProduct: CreateProductUseCase,
        @Inject(ListProductsUseCase) private readonly listProducts: ListProductsUseCase,
        @Inject(GetProductUseCase) private readonly getProduct: GetProductUseCase,
        @Inject(UpdateProductUseCase) private readonly updateProduct: UpdateProductUseCase,
        @Inject(DeleteProductUseCase) private readonly deleteProduct: DeleteProductUseCase,
        @Inject(CreateVariantUseCase) private readonly createVariant: CreateVariantUseCase,
        @Inject(UpdateVariantUseCase) private readonly updateVariant: UpdateVariantUseCase,
        @Inject(DeleteVariantUseCase) private readonly deleteVariant: DeleteVariantUseCase,
        @Inject(AddImageUseCase) private readonly addImage: AddImageUseCase,
        @Inject(RemoveImageUseCase) private readonly removeImage: RemoveImageUseCase,
    ) { }

    // ---------- Products ----------

    @Post()
    @Roles('MANAGER')
    async create(
        @Body(new ZodValidationPipe(CreateProductSchema)) dto: CreateProductDto,
    ) {
        return unwrap(await this.createProduct.execute(dto));
    }

    @Get()
    async list(
        @Query(new ZodValidationPipe(ListProductsSchema)) q: ListProductsDto,
    ) {
        return unwrap(await this.listProducts.execute(q));
    }

    @Get(':id')
    async get(@Param('id') id: string) {
        return unwrap(await this.getProduct.execute(id));
    }

    @Patch(':id')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateProductSchema)) dto: UpdateProductDto,
    ) {
        unwrap(await this.updateProduct.execute(id, dto));
    }

    @Delete(':id')
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string) {
        unwrap(await this.deleteProduct.execute(id));
    }

    // ---------- Variants ----------

    @Post(':productId/variants')
    @Roles('MANAGER')
    async createV(
        @Param('productId') productId: string,
        @Body(new ZodValidationPipe(CreateVariantSchema)) dto: CreateVariantDto,
    ) {
        return unwrap(await this.createVariant.execute(productId, dto));
    }

    @Patch('variants/:variantId')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async updateV(
        @Param('variantId') variantId: string,
        @Body(new ZodValidationPipe(UpdateVariantSchema)) dto: UpdateVariantDto,
    ) {
        unwrap(await this.updateVariant.execute(variantId, dto));
    }

    @Delete('variants/:variantId')
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    async removeV(@Param('variantId') variantId: string) {
        unwrap(await this.deleteVariant.execute(variantId));
    }

    // ---------- Images ----------

    @Post(':productId/images')
    @Roles('MANAGER')
    async addImg(
        @Param('productId') productId: string,
        @Body(new ZodValidationPipe(ImageInputSchema)) dto: ImageInputDto,
    ) {
        return unwrap(await this.addImage.execute(productId, dto));
    }

    @Delete(':productId/images/:imageId')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async removeImg(
        @Param('productId') productId: string,
        @Param('imageId') imageId: string,
    ) {
        unwrap(await this.removeImage.execute(productId, imageId));
    }
}