// src/modules/report/application/use-cases/get-inventory-value.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    REPORT_REPOSITORY,
    type InventoryValueByCategory,
    type InventoryValueByWarehouse,
    type ReportRepositoryPort,
} from '../../domain/ports/report.repository.js';

export interface InventoryValueResult {
    byWarehouse: InventoryValueByWarehouse[];
    byCategory: InventoryValueByCategory[];
    totalValue: number;
    totalQuantity: number;
}

@Injectable()
export class GetInventoryValueUseCase {
    constructor(
        @Inject(REPORT_REPOSITORY) private readonly reports: ReportRepositoryPort,
    ) { }

    async execute(): Promise<Result<InventoryValueResult>> {
        const [byWarehouse, byCategory] = await Promise.all([
            this.reports.getInventoryValueByWarehouse(),
            this.reports.getInventoryValueByCategory(),
        ]);

        const totalValue = byWarehouse.reduce((acc, w) => acc + w.totalValue, 0);
        const totalQuantity = byWarehouse.reduce((acc, w) => acc + w.totalQuantity, 0);

        return Ok({ byWarehouse, byCategory, totalValue, totalQuantity });
    }
}