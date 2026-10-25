// src/modules/report/application/use-cases/get-movement-report.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    REPORT_REPOSITORY,
    type MovementPeriod,
    type ReportRepositoryPort,
} from '../../domain/ports/report.repository.js';
import type { MovementReportDto } from '../dtos/report.dtos.js';

@Injectable()
export class GetMovementReportUseCase {
    constructor(
        @Inject(REPORT_REPOSITORY) private readonly reports: ReportRepositoryPort,
    ) { }

    async execute(dto: MovementReportDto): Promise<Result<MovementPeriod[]>> {
        const toDate = dto.toDate ?? new Date();
        const fromDate = dto.fromDate ?? new Date(toDate.getTime() - 30 * 24 * 60 * 60 * 1000);

        const periods = await this.reports.getMovementPeriods(
            fromDate,
            toDate,
            dto.groupBy,
        );
        return Ok(periods);
    }
}