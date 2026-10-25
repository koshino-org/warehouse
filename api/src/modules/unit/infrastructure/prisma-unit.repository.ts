// src/modules/unit/infrastructure/prisma-unit.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma, type Unit } from '../../../generated/prisma/client.js';
import type {
    CreateUnitInput,
    UnitRepositoryPort,
    UpdateUnitInput,
} from '../domain/ports/unit.repository.js';

@Injectable()
export class PrismaUnitRepository implements UnitRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<Unit | null> {
        return this.prisma.unit.findFirst({ where: { id } });
    }

    findBySymbol(symbol: string): Promise<Unit | null> {
        return this.prisma.unit.findFirst({ where: { symbol } });
    }

    create(input: CreateUnitInput): Promise<Unit> {
        const data = {
            name: input.name,
            symbol: input.symbol,
        } as unknown as Prisma.UnitUncheckedCreateInput;
        return this.prisma.unit.create({ data });
    }

    update(id: string, input: UpdateUnitInput): Promise<Unit> {
        return this.prisma.unit.update({
            where: { id },
            data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.symbol !== undefined && { symbol: input.symbol }),
            },
        });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.unit.delete({ where: { id } });
    }

    list(): Promise<Unit[]> {
        return this.prisma.unit.findMany({ orderBy: { name: 'asc' } });
    }

    countProducts(unitId: string): Promise<number> {
        return this.prisma.product.count({ where: { unitId } });
    }
}