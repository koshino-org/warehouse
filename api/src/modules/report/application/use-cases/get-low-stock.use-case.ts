// src/modules/report/application/use-cases/get-low-stock.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    REPORT_REPOSITORY,
    type LowStockItem,
    type ReportRepositoryPort,
} from '../../domain/ports/report.repository.js';
import type { LowStockDto } from '../dtos/report.dtos.js';

@Injectable()
export class GetLowStockUseCase {
    constructor(
        @Inject(REPORT_REPOSITORY) private readonly reports: ReportRepositoryPort,
    ) { }

    async execute(dto: LowStockDto): Promise<Result<LowStockItem[]>> {
        return Ok(await this.reports.getLowStockItems(dto.limit));
    }
}