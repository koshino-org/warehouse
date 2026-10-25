// src/modules/warehouse/infrastructure/prisma-warehouse.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma, type Warehouse } from '../../../generated/prisma/client.js';
import type {
    CreateWarehouseInput,
    ListWarehousesFilter,
    UpdateWarehouseInput,
    WarehouseRepositoryPort,
} from '../domain/ports/warehouse.repository.js';

@Injectable()
export class PrismaWarehouseRepository implements WarehouseRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<Warehouse | null> {
        return this.prisma.warehouse.findUnique({ where: { id } });
    }

    findByCode(code: string): Promise<Warehouse | null> {
        return this.prisma.warehouse.findFirst({ where: { code } });
    }

    create(input: CreateWarehouseInput): Promise<Warehouse> {
        const data = {
            code: input.code,
            name: input.name,
            ...(input.address !== undefined && { address: input.address }),
        } as unknown as Prisma.WarehouseUncheckedCreateInput;
        return this.prisma.warehouse.create({ data });
    }

    update(id: string, input: UpdateWarehouseInput): Promise<Warehouse> {
        return this.prisma.warehouse.update({
            where: { id },
            data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.address !== undefined && { address: input.address }),
                ...(input.isActive !== undefined && { isActive: input.isActive }),
            },
        });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.warehouse.delete({ where: { id } });
    }

    async list(filter: ListWarehousesFilter) {
        const where: Prisma.WarehouseWhereInput = {
            ...(filter.isActive !== undefined && { isActive: filter.isActive }),
            ...(filter.search && {
                OR: [
                    { name: { contains: filter.search, mode: 'insensitive' } },
                    { code: { contains: filter.search, mode: 'insensitive' } },
                ],
            }),
        };

        const [items, total] = await Promise.all([
            this.prisma.warehouse.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: filter.skip,
                take: filter.take,
            }),
            this.prisma.warehouse.count({ where }),
        ]);

        return { items, total };
    }

    countActiveInventory(warehouseId: string): Promise<number> {
        return this.prisma.inventory.count({
            where: { warehouseId, quantity: { gt: 0 } },
        });
    }

    countMovements(warehouseId: string): Promise<number> {
        return this.prisma.stockMovement.count({ where: { warehouseId } });
    }
}