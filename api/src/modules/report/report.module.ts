// src/modules/report/report.module.ts
import { Module } from '@nestjs/common';
import { ReportController } from './presentation/report.controller.js';
import { GetDashboardUseCase } from './application/use-cases/get-dashboard.use-case.js';
import { GetInventoryValueUseCase } from './application/use-cases/get-inventory-value.use-case.js';
import { GetMovementReportUseCase } from './application/use-cases/get-movement-report.use-case.js';
import { GetLowStockUseCase } from './application/use-cases/get-low-stock.use-case.js';
import { PrismaReportRepository } from './infrastructure/prisma-report.repository.js';
import { REPORT_REPOSITORY } from './domain/ports/report.repository.js';

@Module({
    controllers: [ReportController],
    providers: [
        GetDashboardUseCase,
        GetInventoryValueUseCase,
        GetMovementReportUseCase,
        GetLowStockUseCase,
        { provide: REPORT_REPOSITORY, useClass: PrismaReportRepository },
    ],
})
export class ReportModule { }