// src/modules/report/presentation/report.controller.ts
import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../../../core/shared/pipes/zod-validation.pipe.js';
import { TenantScoped } from '../../../core/shared/decorators/tenant-scoped.decorator.js';
import { Roles } from '../../../core/shared/decorators/roles.decorator.js';
import { unwrap } from '../../../core/shared/utils/unwrap.js';
import { GetDashboardUseCase } from '../application/use-cases/get-dashboard.use-case.js';
import { GetInventoryValueUseCase } from '../application/use-cases/get-inventory-value.use-case.js';
import { GetMovementReportUseCase } from '../application/use-cases/get-movement-report.use-case.js';
import { GetLowStockUseCase } from '../application/use-cases/get-low-stock.use-case.js';
import {
    DashboardSchema,
    LowStockSchema,
    MovementReportSchema,
    type DashboardDto,
    type LowStockDto,
    type MovementReportDto,
} from '../application/dtos/report.dtos.js';

@TenantScoped()
@Controller('reports')
export class ReportController {
    constructor(
        @Inject(GetDashboardUseCase) private readonly getDashboard: GetDashboardUseCase,
        @Inject(GetInventoryValueUseCase) private readonly getInventoryValue: GetInventoryValueUseCase,
        @Inject(GetMovementReportUseCase) private readonly getMovementReport: GetMovementReportUseCase,
        @Inject(GetLowStockUseCase) private readonly getLowStock: GetLowStockUseCase,
    ) { }

    @Get('dashboard')
    @Roles('VIEWER')
    async dashboard(
        @Query(new ZodValidationPipe(DashboardSchema)) q: DashboardDto,
    ) {
        return unwrap(await this.getDashboard.execute(q));
    }

    @Get('inventory-value')
    @Roles('VIEWER')
    async inventoryValue() {
        return unwrap(await this.getInventoryValue.execute());
    }

    @Get('stock-movements')
    @Roles('VIEWER')
    async stockMovements(
        @Query(new ZodValidationPipe(MovementReportSchema)) q: MovementReportDto,
    ) {
        return unwrap(await this.getMovementReport.execute(q));
    }

    @Get('low-stock')
    @Roles('VIEWER')
    async lowStock(
        @Query(new ZodValidationPipe(LowStockSchema)) q: LowStockDto,
    ) {
        return unwrap(await this.getLowStock.execute(q));
    }
}