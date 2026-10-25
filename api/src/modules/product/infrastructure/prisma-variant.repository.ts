// src/modules/product/infrastructure/prisma-variant.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma, type ProductVariant } from '../../../generated/prisma/client.js';
import type {
    CreateVariantInput,
    UpdateVariantInput,
    VariantRepositoryPort,
} from '../domain/ports/variant.repository.js';

@Injectable()
export class PrismaVariantRepository implements VariantRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<ProductVariant | null> {
        return this.prisma.productVariant.findFirst({
            where: { id, },
        });
    }

    findBySku(sku: string) {
        return this.prisma.productVariant.findFirst({ where: { sku } });
    }

    async delete(id: string) {
        await this.prisma.productVariant.delete({ where: { id } });
    }

    countMovements(variantId: string) {
        return this.prisma.stockMovement.count({ where: { variantId } });
    }

    findByBarcode(barcode: string): Promise<ProductVariant | null> {
        return this.prisma.productVariant.findFirst({
            where: { barcode, },
        });
    }

    listByProduct(productId: string): Promise<ProductVariant[]> {
        return this.prisma.productVariant.findMany({
            where: { productId, },
            orderBy: { createdAt: 'asc' },
        });
    }

    create(input: CreateVariantInput): Promise<ProductVariant> {
        const data = {
            productId: input.productId,
            sku: input.sku,
            ...(input.barcode !== undefined && { barcode: input.barcode }),
            ...(input.name !== undefined && { name: input.name }),
            ...(input.attributes !== undefined && {
                attributes: input.attributes as Prisma.InputJsonValue,
            }),
            ...(input.costPrice !== undefined && { costPrice: input.costPrice }),
            ...(input.salePrice !== undefined && { salePrice: input.salePrice }),
            ...(input.isActive !== undefined && { isActive: input.isActive }),
        } as unknown as Prisma.ProductVariantUncheckedCreateInput;

        return this.prisma.productVariant.create({ data });
    }

    update(id: string, input: UpdateVariantInput): Promise<ProductVariant> {
        return this.prisma.productVariant.update({
            where: { id },
            data: {
                ...(input.barcode !== undefined && { barcode: input.barcode }),
                ...(input.name !== undefined && { name: input.name }),
                ...(input.attributes !== undefined && {
                    attributes:
                        input.attributes === null
                            ? Prisma.DbNull
                            : (input.attributes as Prisma.InputJsonValue),
                }),
                ...(input.costPrice !== undefined && { costPrice: input.costPrice }),
                ...(input.salePrice !== undefined && { salePrice: input.salePrice }),
                ...(input.isActive !== undefined && { isActive: input.isActive }),
            },
        });
    }

    countActiveInventory(variantId: string): Promise<number> {
        return this.prisma.inventory.count({
            where: { variantId, quantity: { gt: 0 } },
        });
    }
}