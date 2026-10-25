// src/modules/report/infrastructure/prisma-report.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { requestContext } from '../../../core/shared/context/request-context.js';
import type {
    DashboardStats,
    InventoryValueByCategory,
    InventoryValueByWarehouse,
    LowStockItem,
    MovementGroupBy,
    MovementPeriod,
    RecentMovement,
    ReportRepositoryPort,
} from '../domain/ports/report.repository.js';

@Injectable()
export class PrismaReportRepository implements ReportRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    private requireTenantId(): string {
        const tenantId = requestContext.tenantId;
        if (!tenantId) {
            throw new Error(
                'SECURITY: Report executed without tenant context. ' +
                'This endpoint must be protected by @TenantScoped().',
            );
        }
        return tenantId;
    }

    // ============================================================
    // Dashboard
    // ============================================================

    async getDashboardStats(): Promise<DashboardStats> {
        const tenantId = this.requireTenantId();

        const [
            totalProducts,
            totalVariants,
            totalWarehouses,
            totalCategories,
            stockAggregate,
            valueRow,
            lowStockRow,
            outOfStockRow,
        ] = await Promise.all([
            this.prisma.product.count({}),
            this.prisma.productVariant.count({}),
            this.prisma.warehouse.count({}),
            this.prisma.category.count({}),
            this.prisma.inventory.aggregate({ _sum: { quantity: true } }),
            this.prisma.tenantRawQuery<{ total_value: number }>(Prisma.sql`
        SELECT COALESCE(SUM(i."quantity" * COALESCE(v."costPrice", 0)), 0)::float8 AS total_value
        FROM "inventories" i
        LEFT JOIN "product_variants" v ON v."id" = i."variantId"
        WHERE i."tenantId" = ${tenantId}
      `),
            this.prisma.tenantRawQuery<{ count: number }>(Prisma.sql`
        SELECT COUNT(*)::int AS count
        FROM "inventories"
        WHERE "tenantId" = ${tenantId}
          AND "quantity" <= "minStock"
          AND "minStock" > 0
      `),
            this.prisma.tenantRawQuery<{ count: number }>(Prisma.sql`
        SELECT COUNT(*)::int AS count
        FROM "inventories"
        WHERE "tenantId" = ${tenantId} AND "quantity" = 0
      `),
        ]);

        return {
            totalProducts,
            totalVariants,
            totalWarehouses,
            totalCategories,
            totalQuantityInStock: stockAggregate._sum.quantity ?? 0,
            totalInventoryValue: valueRow[0]?.total_value ?? 0,
            lowStockCount: lowStockRow[0]?.count ?? 0,
            outOfStockCount: outOfStockRow[0]?.count ?? 0,
        };
    }

    // ============================================================
    // Recent movements
    // ============================================================

    async getRecentMovements(limit: number): Promise<RecentMovement[]> {
        const tenantId = this.requireTenantId();

        type Row = {
            id: string;
            type: string;
            reason: string;
            quantity: number;
            variant_sku: string;
            product_name: string;
            warehouse_name: string;
            created_by_name: string | null;
            created_at: Date;
        };

        const rows = await this.prisma.tenantRawQuery<Row>(Prisma.sql`
      SELECT
        m."id"                                     AS id,
        m."type"::text                             AS type,
        m."reason"::text                           AS reason,
        m."quantity"                               AS quantity,
        v."sku"                                    AS variant_sku,
        p."name"                                   AS product_name,
        w."name"                                   AS warehouse_name,
        u."fullName"                               AS created_by_name,
        m."createdAt"                              AS created_at
      FROM "stock_movements" m
      JOIN "product_variants" v ON v."id" = m."variantId"
      JOIN "products"         p ON p."id" = v."productId"
      JOIN "warehouses"       w ON w."id" = m."warehouseId"
      LEFT JOIN "users"       u ON u."id" = m."createdById"
      WHERE m."tenantId" = ${tenantId}
      ORDER BY m."createdAt" DESC
      LIMIT ${limit}
    `);

        return rows.map((r) => ({
            id: r.id,
            type: r.type,
            reason: r.reason,
            quantity: r.quantity,
            variantSku: r.variant_sku,
            productName: r.product_name,
            warehouseName: r.warehouse_name,
            createdByName: r.created_by_name,
            createdAt: r.created_at,
        }));
    }

    // ============================================================
    // Inventory value by warehouse
    // ============================================================

    async getInventoryValueByWarehouse(): Promise<InventoryValueByWarehouse[]> {
        const tenantId = this.requireTenantId();

        type Row = {
            warehouse_id: string;
            warehouse_code: string;
            warehouse_name: string;
            item_count: number;
            total_quantity: number;
            total_value: number;
        };

        const rows = await this.prisma.tenantRawQuery<Row>(Prisma.sql`
      SELECT
        w."id"                                              AS warehouse_id,
        w."code"                                            AS warehouse_code,
        w."name"                                            AS warehouse_name,
        COUNT(i."id")::int                                  AS item_count,
        COALESCE(SUM(i."quantity"), 0)::int                 AS total_quantity,
        COALESCE(SUM(i."quantity" * COALESCE(v."costPrice", 0)), 0)::float8 AS total_value
      FROM "warehouses" w
      LEFT JOIN "inventories" i
        ON i."warehouseId" = w."id" AND i."tenantId" = w."tenantId"
      LEFT JOIN "product_variants" v ON v."id" = i."variantId"
      WHERE w."tenantId" = ${tenantId}
      GROUP BY w."id", w."code", w."name"
      ORDER BY total_value DESC
    `);

        return rows.map((r) => ({
            warehouseId: r.warehouse_id,
            warehouseCode: r.warehouse_code,
            warehouseName: r.warehouse_name,
            itemCount: r.item_count,
            totalQuantity: r.total_quantity,
            totalValue: r.total_value,
        }));
    }

    // ============================================================
    // Inventory value by category
    // ============================================================

    async getInventoryValueByCategory(): Promise<InventoryValueByCategory[]> {
        const tenantId = this.requireTenantId();

        type Row = {
            category_id: string | null;
            category_name: string | null;
            item_count: number;
            total_quantity: number;
            total_value: number;
        };

        const rows = await this.prisma.tenantRawQuery<Row>(Prisma.sql`
      SELECT
        c."id"                                              AS category_id,
        c."name"                                            AS category_name,
        COUNT(i."id")::int                                  AS item_count,
        COALESCE(SUM(i."quantity"), 0)::int                 AS total_quantity,
        COALESCE(SUM(i."quantity" * COALESCE(v."costPrice", 0)), 0)::float8 AS total_value
      FROM "inventories" i
      JOIN "product_variants" v ON v."id" = i."variantId"
      JOIN "products"         p ON p."id" = v."productId"
      LEFT JOIN "categories"  c ON c."id" = p."categoryId"
      WHERE i."tenantId" = ${tenantId}
      GROUP BY c."id", c."name"
      ORDER BY total_value DESC
    `);

        return rows.map((r) => ({
            categoryId: r.category_id,
            categoryName: r.category_name,
            itemCount: r.item_count,
            totalQuantity: r.total_quantity,
            totalValue: r.total_value,
        }));
    }

    // ============================================================
    // Stock movements grouped by period
    // ============================================================

    async getMovementPeriods(
        fromDate: Date,
        toDate: Date,
        groupBy: MovementGroupBy,
    ): Promise<MovementPeriod[]> {
        const tenantId = this.requireTenantId();

        type Row = {
            date: string;
            in_quantity: number;
            out_quantity: number;
            transfer_count: number;
            adjustment_count: number;
        };

        // `DATE_TRUNC` unit must be a literal — safe branch (no user interpolation).
        const query =
            groupBy === 'week'
                ? Prisma.sql`
            SELECT
              DATE_TRUNC('week', m."createdAt")::date::text AS date,
              COALESCE(SUM(CASE WHEN m."type" = 'IN'  THEN m."quantity" ELSE 0 END), 0)::int  AS in_quantity,
              COALESCE(SUM(CASE WHEN m."type" = 'OUT' THEN m."quantity" ELSE 0 END), 0)::int  AS out_quantity,
              COUNT(CASE WHEN m."type" = 'TRANSFER'   THEN 1 END)::int AS transfer_count,
              COUNT(CASE WHEN m."type" = 'ADJUSTMENT' THEN 1 END)::int AS adjustment_count
            FROM "stock_movements" m
            WHERE m."tenantId" = ${tenantId}
              AND m."createdAt" >= ${fromDate}
              AND m."createdAt" <= ${toDate}
            GROUP BY DATE_TRUNC('week', m."createdAt")
            ORDER BY date ASC
          `
                : Prisma.sql`
            SELECT
              DATE_TRUNC('day', m."createdAt")::date::text AS date,
              COALESCE(SUM(CASE WHEN m."type" = 'IN'  THEN m."quantity" ELSE 0 END), 0)::int  AS in_quantity,
              COALESCE(SUM(CASE WHEN m."type" = 'OUT' THEN m."quantity" ELSE 0 END), 0)::int  AS out_quantity,
              COUNT(CASE WHEN m."type" = 'TRANSFER'   THEN 1 END)::int AS transfer_count,
              COUNT(CASE WHEN m."type" = 'ADJUSTMENT' THEN 1 END)::int AS adjustment_count
            FROM "stock_movements" m
            WHERE m."tenantId" = ${tenantId}
              AND m."createdAt" >= ${fromDate}
              AND m."createdAt" <= ${toDate}
            GROUP BY DATE_TRUNC('day', m."createdAt")
            ORDER BY date ASC
          `;

        const rows = await this.prisma.tenantRawQuery<Row>(query);

        return rows.map((r) => ({
            date: r.date,
            inQuantity: r.in_quantity,
            outQuantity: r.out_quantity,
            transferCount: r.transfer_count,
            adjustmentCount: r.adjustment_count,
        }));
    }

    // ============================================================
    // Low stock items
    // ============================================================

    async getLowStockItems(limit: number): Promise<LowStockItem[]> {
        const tenantId = this.requireTenantId();

        type Row = {
            inventory_id: string;
            variant_id: string;
            variant_sku: string;
            product_name: string;
            warehouse_name: string;
            location_code: string | null;
            quantity: number;
            min_stock: number;
            deficit: number;
        };

        const rows = await this.prisma.tenantRawQuery<Row>(Prisma.sql`
      SELECT
        i."id"                          AS inventory_id,
        v."id"                          AS variant_id,
        v."sku"                         AS variant_sku,
        p."name"                        AS product_name,
        w."name"                        AS warehouse_name,
        l."code"                        AS location_code,
        i."quantity"                    AS quantity,
        i."minStock"                    AS min_stock,
        (i."minStock" - i."quantity")::int AS deficit
      FROM "inventories" i
      JOIN "product_variants" v ON v."id" = i."variantId"
      JOIN "products"         p ON p."id" = v."productId"
      JOIN "warehouses"       w ON w."id" = i."warehouseId"
      LEFT JOIN "locations"   l ON l."id" = i."locationId"
      WHERE i."tenantId" = ${tenantId}
        AND i."quantity" <= i."minStock"
        AND i."minStock" > 0
      ORDER BY (i."minStock" - i."quantity") DESC, i."quantity" ASC
      LIMIT ${limit}
    `);

        return rows.map((r) => ({
            inventoryId: r.inventory_id,
            variantId: r.variant_id,
            variantSku: r.variant_sku,
            productName: r.product_name,
            warehouseName: r.warehouse_name,
            locationCode: r.location_code,
            quantity: r.quantity,
            minStock: r.min_stock,
            deficit: r.deficit,
        }));
    }
}