// src/modules/inventory/application/use-cases/get-variant-stock.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';
import {
    INVENTORY_REPOSITORY,
    type InventoryRepositoryPort,
} from '../../domain/ports/inventory.repository.js';

export interface VariantStockByWarehouse {
    warehouseId: string;
    warehouseCode: string;
    warehouseName: string;
    locationId: string | null;
    locationCode: string | null;
    quantity: number;
    reserved: number;
    available: number;
    minStock: number;
    maxStock: number | null;
}

@Injectable()
export class GetVariantStockUseCase {
    constructor(
        @Inject(INVENTORY_REPOSITORY) private readonly inventories: InventoryRepositoryPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
    ) { }

    async execute(variantId: string): Promise<Result<VariantStockByWarehouse[]>> {
        const variant = await this.prisma.productVariant.findFirst({
            where: { id: variantId },
        });
        if (!variant) {
            return Err(new DomainError(ErrorCode.VARIANT_NOT_FOUND, 'Variant not found'));
        }

        const rows = await this.inventories.findByVariant(variantId);

        // enrich with warehouse/location codes
        const warehouseIds = [...new Set(rows.map((r) => r.warehouseId))];
        const locationIds = [...new Set(rows.map((r) => r.locationId).filter(Boolean))] as string[];

        const [warehouses, locations] = await Promise.all([
            warehouseIds.length > 0
                ? this.prisma.warehouse.findMany({
                    where: { id: { in: warehouseIds } },
                    select: { id: true, code: true, name: true },
                })
                : Promise.resolve([]),
            locationIds.length > 0
                ? this.prisma.location.findMany({
                    where: { id: { in: locationIds } },
                    select: { id: true, code: true },
                })
                : Promise.resolve([]),
        ]);

        const wMap = new Map(warehouses.map((w) => [w.id, w]));
        const lMap = new Map(locations.map((l) => [l.id, l]));

        return Ok(
            rows.map((r) => ({
                warehouseId: r.warehouseId,
                warehouseCode: wMap.get(r.warehouseId)?.code ?? '',
                warehouseName: wMap.get(r.warehouseId)?.name ?? '',
                locationId: r.locationId,
                locationCode: r.locationId ? (lMap.get(r.locationId)?.code ?? null) : null,
                quantity: r.quantity,
                reserved: r.reserved,
                available: r.quantity - r.reserved,
                minStock: r.minStock,
                maxStock: r.maxStock,
            })),
        );
    }
}