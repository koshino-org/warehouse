// src/modules/warehouse/infrastructure/prisma-location.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import type { Location, Prisma } from '../../../generated/prisma/client.js';
import type {
    CreateLocationInput,
    LocationRepositoryPort,
    RestoreLocationInput,
    UpdateLocationInput,
} from '../domain/ports/location.repository.js';

@Injectable()
export class PrismaLocationRepository implements LocationRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<Location | null> {
        return this.prisma.location.findFirst({
            where: { id },
        });
    }

    findByWarehouseAndCode(warehouseId: string, code: string,): Promise<Location | null> {
        return this.prisma.location.findFirst({
            where: { warehouseId, code },
        });
    }

    async delete(id: string) {
        await this.prisma.location.delete({ where: { id } });
    }

    countMovements(locationId: string) {
        return this.prisma.stockMovement.count({ where: { locationId } });
    }

    create(input: CreateLocationInput): Promise<Location> {
        // tenantId is injected by tenantIsolationExtension at runtime.
        const data = {
            warehouseId: input.warehouseId,
            code: input.code,
            ...(input.name !== undefined && { name: input.name }),
        } as unknown as Prisma.LocationUncheckedCreateInput;

        return this.prisma.location.create({ data });
    }

    update(id: string, input: UpdateLocationInput): Promise<Location> {
        return this.prisma.location.update({
            where: { id },
            data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.isActive !== undefined && { isActive: input.isActive }),
            },
        });
    }

    listByWarehouse(warehouseId: string): Promise<Location[]> {
        return this.prisma.location.findMany({
            where: { warehouseId },
            orderBy: { code: 'asc' },
        });
    }

    countActiveInventory(locationId: string): Promise<number> {
        return this.prisma.inventory.count({
            where: { locationId, quantity: { gt: 0 } },
        });
    }
}