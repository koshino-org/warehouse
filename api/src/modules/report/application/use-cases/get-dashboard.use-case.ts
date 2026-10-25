// src/modules/report/application/use-cases/get-dashboard.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    REPORT_REPOSITORY,
    type DashboardStats,
    type RecentMovement,
    type ReportRepositoryPort,
} from '../../domain/ports/report.repository.js';
import type { DashboardDto } from '../dtos/report.dtos.js';

export interface DashboardResult {
    stats: DashboardStats;
    recentMovements: RecentMovement[];
}

@Injectable()
export class GetDashboardUseCase {
    constructor(
        @Inject(REPORT_REPOSITORY) private readonly reports: ReportRepositoryPort,
    ) { }

    async execute(dto: DashboardDto): Promise<Result<DashboardResult>> {
        const [stats, recentMovements] = await Promise.all([
            this.reports.getDashboardStats(),
            this.reports.getRecentMovements(dto.recentMovementsLimit),
        ]);
        return Ok({ stats, recentMovements });
    }
}