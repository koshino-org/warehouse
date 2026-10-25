// src/lib/api/reports.ts
import { api } from './client';
import type {
    DashboardResult,
    InventoryValueResult,
    LowStockItem,
    MovementPeriod,
} from '@/types/reports';

export interface MovementReportParams {
    fromDate?: string;
    toDate?: string;
    groupBy?: 'day' | 'week';
}

export const reportsApi = {
    dashboard: (recentMovementsLimit = 10) =>
        api
            .get<DashboardResult>('/reports/dashboard', {
                params: { recentMovementsLimit },
            })
            .then((r) => r.data),

    inventoryValue: () =>
        api.get<InventoryValueResult>('/reports/inventory-value').then((r) => r.data),

    stockMovements: (params: MovementReportParams = {}) =>
        api
            .get<MovementPeriod[]>('/reports/stock-movements', { params })
            .then((r) => r.data),

    lowStock: (limit = 20) =>
        api
            .get<LowStockItem[]>('/reports/low-stock', { params: { limit } })
            .then((r) => r.data),
};