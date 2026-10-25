// src/modules/inventory/infrastructure/prisma-inventory.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma } from '../../../generated/prisma/client.js';
import type { Inventory } from '../../../generated/prisma/client.js';
import type {
    InventoryListItem,
    InventoryRepositoryPort,
    ListInventoryFilter,
} from '../domain/ports/inventory.repository.js';

const LIST_INCLUDE = {
    variant: {
        select: {
            id: true,
            sku: true,
            barcode: true,
            name: true,
            product: { select: { id: true, name: true, slug: true } },
        },
    },
    warehouse: { select: { id: true, code: true, name: true } },
    location: { select: { id: true, code: true, name: true } },
};

@Injectable()
export class PrismaInventoryRepository implements InventoryRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findOne(
        variantId: string,
        warehouseId: string,
        locationId: string | null,
    ): Promise<Inventory | null> {
        return this.prisma.inventory.findFirst({
            where: {
                variantId,
                warehouseId,
                locationId: locationId ?? null,
            },
        });
    }

    findByVariant(variantId: string): Promise<Inventory[]> {
        return this.prisma.inventory.findMany({
            where: { variantId },
            orderBy: [{ warehouseId: 'asc' }, { locationId: 'asc' }],
        });
    }

    async tryDecrement(id: string, amount: number): Promise<Inventory | null> {
        // atomic: only updates if quantity >= amount
        const updated = await this.prisma.inventory.updateMany({
            where: { id, quantity: { gte: amount } },
            data: { quantity: { decrement: amount } },
        });

        if (updated.count === 0) return null;
        return this.prisma.inventory.findUnique({ where: { id } });
    }

    async incrementOrCreate(input: {
        variantId: string;
        warehouseId: string;
        locationId: string | null;
        amount: number;
    }): Promise<Inventory> {
        const existing = await this.findOne(
            input.variantId,
            input.warehouseId,
            input.locationId,
        );

        if (existing) {
            return this.prisma.inventory.update({
                where: { id: existing.id },
                data: { quantity: { increment: input.amount } },
            });
        }

        return this.prisma.inventory.create({
            data: {
                variantId: input.variantId,
                warehouseId: input.warehouseId,
                locationId: input.locationId,
                quantity: input.amount,
                reserved: 0,
                minStock: 0,
            } as unknown as Prisma.InventoryUncheckedCreateInput,
        });
    }

    async setLimits(
        id: string,
        input: { minStock?: number; maxStock?: number | null },
    ): Promise<Inventory | null> {
        const existing = await this.prisma.inventory.findFirst({ where: { id } });
        if (!existing) return null;
        return this.prisma.inventory.update({
            where: { id },
            data: {
                ...(input.minStock !== undefined && { minStock: input.minStock }),
                ...(input.maxStock !== undefined && { maxStock: input.maxStock }),
            },
        });
    }

    async list(
        filter: ListInventoryFilter,
    ): Promise<{ items: InventoryListItem[]; total: number }> {
        const where: Prisma.InventoryWhereInput = {
            ...(filter.variantId && { variantId: filter.variantId }),
            ...(filter.warehouseId && { warehouseId: filter.warehouseId }),
            ...(filter.locationId && { locationId: filter.locationId }),
            ...(filter.lowStockOnly && {
                quantity: { lte: this.prisma.inventory.fields.minStock },
            }),
            ...(filter.search && {
                variant: {
                    OR: [
                        { sku: { contains: filter.search, mode: 'insensitive' } },
                        { barcode: { contains: filter.search, mode: 'insensitive' } },
                        { name: { contains: filter.search, mode: 'insensitive' } },
                        {
                            product: {
                                name: { contains: filter.search, mode: 'insensitive' },
                            },
                        },
                    ],
                },
            }),
        };

        const [items, total] = await Promise.all([
            this.prisma.inventory.findMany({
                where,
                include: LIST_INCLUDE,
                orderBy: { updatedAt: 'desc' },
                skip: filter.skip,
                take: filter.take,
            }),
            this.prisma.inventory.count({ where }),
        ]);

        return { items, total };
    }

    countLowStock(): Promise<number> {
        return this.prisma.inventory.count({
            where: { quantity: { lte: this.prisma.inventory.fields.minStock } },
        });
    }
}