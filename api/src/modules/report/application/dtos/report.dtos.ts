// src/modules/report/application/dtos/report.dtos.ts
import { z } from 'zod';

export const MovementReportSchema = z.object({
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    groupBy: z.enum(['day', 'week']).default('day'),
});
export type MovementReportDto = z.infer<typeof MovementReportSchema>;

export const LowStockSchema = z.object({
    limit: z.coerce.number().int().positive().max(200).default(20),
});
export type LowStockDto = z.infer<typeof LowStockSchema>;

export const DashboardSchema = z.object({
    recentMovementsLimit: z.coerce.number().int().positive().max(50).default(10),
});
export type DashboardDto = z.infer<typeof DashboardSchema>;