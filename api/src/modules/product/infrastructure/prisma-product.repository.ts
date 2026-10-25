// src/modules/product/infrastructure/prisma-product.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import {
    Prisma,
    type Product,
    type ProductImage,
} from '../../../generated/prisma/client.js';
import type {
    CreateProductInput,
    ListProductsFilter,
    ProductImageInput,
    ProductListItem,
    ProductRepositoryPort,
    ProductWithRelations,
    UpdateProductInput,
} from '../domain/ports/product.repository.js';

const DETAIL_INCLUDE = {
    category: { select: { id: true, name: true, slug: true } },
    unit: { select: { id: true, name: true, symbol: true } },
    images: { orderBy: { position: 'asc' as const } },
    variants: {
        orderBy: { createdAt: 'asc' as const },
    },
};

const LIST_INCLUDE = {
    category: { select: { id: true, name: true } },
    unit: { select: { id: true, symbol: true } },
    images: { take: 1, orderBy: { position: 'asc' as const } },
    _count: { select: { variants: true } },
};

@Injectable()
export class PrismaProductRepository implements ProductRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<ProductWithRelations | null> {
        return this.prisma.product.findFirst({
            where: { id },
            include: DETAIL_INCLUDE,
        });
    }

    findBasicById(id: string): Promise<Product | null> {
        return this.prisma.product.findFirst({ where: { id } });
    }

    findBySlug(slug: string) {
        return this.prisma.product.findFirst({ where: { slug } });
    }

    async delete(id: string) {
        await this.prisma.product.delete({ where: { id } });
    }

    async countInventoryForProduct(productId: string): Promise<number> {
        return this.prisma.inventory.count({
            where: { variant: { productId }, quantity: { gt: 0 } },
        });
    }

    async countMovementsForProduct(productId: string): Promise<number> {
        return this.prisma.stockMovement.count({
            where: { variant: { productId } },
        });
    }

    async findExistingSkus(skus: string[]): Promise<string[]> {
        if (skus.length === 0) return [];
        const rows = await this.prisma.productVariant.findMany({
            where: { sku: { in: skus } },
            select: { sku: true },
        });
        return rows.map((r) => r.sku);
    }

    async create(input: CreateProductInput): Promise<Product> {
        return this.prisma.tenantTransaction(async (tx) => {
            const product = await tx.product.create({
                data: {
                    name: input.name,
                    slug: input.slug,
                    ...(input.description !== undefined && { description: input.description }),
                    ...(input.brand !== undefined && { brand: input.brand }),
                    ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
                    ...(input.unitId !== undefined && { unitId: input.unitId }),
                    ...(input.isActive !== undefined && { isActive: input.isActive }),
                } as unknown as Prisma.ProductUncheckedCreateInput,
            });

            if (input.variants && input.variants.length > 0) {
                await tx.productVariant.createMany({
                    data: input.variants.map((v) => ({
                        productId: product.id,
                        sku: v.sku,
                        ...(v.barcode !== undefined && { barcode: v.barcode }),
                        ...(v.name !== undefined && { name: v.name }),
                        ...(v.attributes !== undefined && {
                            attributes: v.attributes as Prisma.InputJsonValue,
                        }),
                        ...(v.costPrice !== undefined && { costPrice: v.costPrice }),
                        ...(v.salePrice !== undefined && { salePrice: v.salePrice }),
                        ...(v.isActive !== undefined && { isActive: v.isActive }),
                    })) as unknown as Prisma.ProductVariantCreateManyInput[],
                });
            }

            if (input.images && input.images.length > 0) {
                await tx.productImage.createMany({
                    data: input.images.map((img, i) => ({
                        productId: product.id,
                        url: img.url,
                        ...(img.alt !== undefined && { alt: img.alt }),
                        position: img.position ?? i,
                    })) as unknown as Prisma.ProductImageCreateManyInput[],
                });
            }

            return product;
        });
    }

    update(id: string, input: UpdateProductInput): Promise<Product> {
        return this.prisma.product.update({
            where: { id },
            data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.slug !== undefined && { slug: input.slug }),
                ...(input.description !== undefined && { description: input.description }),
                ...(input.brand !== undefined && { brand: input.brand }),
                ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
                ...(input.unitId !== undefined && { unitId: input.unitId }),
                ...(input.isActive !== undefined && { isActive: input.isActive }),
            },
        });
    }

    async list(filter: ListProductsFilter): Promise<{ items: ProductListItem[]; total: number }> {
        const where: Prisma.ProductWhereInput = {
            ...(filter.isActive !== undefined && { isActive: filter.isActive }),
            ...(filter.categoryId && { categoryId: filter.categoryId }),
            ...(filter.unitId && { unitId: filter.unitId }),
            ...(filter.search && {
                OR: [
                    { name: { contains: filter.search, mode: 'insensitive' } },
                    { slug: { contains: filter.search, mode: 'insensitive' } },
                    { brand: { contains: filter.search, mode: 'insensitive' } },
                    { variants: { some: { sku: { contains: filter.search, mode: 'insensitive' } } } },
                ],
            }),
        };

        const [items, total] = await Promise.all([
            this.prisma.product.findMany({
                where,
                include: LIST_INCLUDE,
                orderBy: { createdAt: 'desc' },
                skip: filter.skip,
                take: filter.take,
            }),
            this.prisma.product.count({ where }),
        ]);

        return { items, total };
    }

    async replaceImages(productId: string, images: ProductImageInput[]): Promise<void> {
        await this.prisma.tenantTransaction(async (tx) => {
            // extension خودکار tenantId رو اضافه می‌کنه
            await tx.productImage.deleteMany({ where: { productId } });
            if (images.length > 0) {
                await tx.productImage.createMany({
                    data: images.map((img, i) => ({
                        productId,
                        url: img.url,
                        ...(img.alt !== undefined && { alt: img.alt }),
                        position: img.position ?? i,
                    })) as unknown as Prisma.ProductImageCreateManyInput[],
                });
            }
        });
    }

    addImage(productId: string, image: ProductImageInput): Promise<ProductImage> {
        const data = {
            productId,
            url: image.url,
            ...(image.alt !== undefined && { alt: image.alt }),
            position: image.position ?? 0,
        } as unknown as Prisma.ProductImageUncheckedCreateInput;

        return this.prisma.productImage.create({ data });
    }

    async removeImage(productId: string, imageId: string): Promise<void> {
        // extension خودکار tenantId رو اضافه می‌کنه
        await this.prisma.productImage.deleteMany({
            where: { id: imageId, productId },
        });
    }
}