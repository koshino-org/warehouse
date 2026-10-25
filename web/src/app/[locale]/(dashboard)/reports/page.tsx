// src/app/[locale]/(dashboard)/reports/page.tsx
'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import {
    Boxes,
    DollarSign,
    Package,
    AlertTriangle,
    PackageX,
    Warehouse,
    FolderTree,
    Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/reports/stat-card';
import { WarehouseValueChart, CategoryValueChart } from '@/components/reports/value-charts';
import { MovementTrendChart } from '@/components/reports/movement-trend-chart';
import { reportsApi } from '@/lib/api/reports';
import { formatNumber } from '@/lib/utils/format';
import { Link } from '@/i18n/navigation';

type GroupBy = 'day' | 'week';
type RangeDays = 7 | 30 | 90;

export default function ReportsPage() {
    const t = useTranslations('reports');
    const locale = useLocale();

    const [groupBy, setGroupBy] = useState<GroupBy>('day');
    const [rangeDays, setRangeDays] = useState<RangeDays>(30);

    const dashboardQuery = useQuery({
        queryKey: ['reports', 'dashboard'],
        queryFn: () => reportsApi.dashboard(10),
    });

    const valueQuery = useQuery({
        queryKey: ['reports', 'inventory-value'],
        queryFn: () => reportsApi.inventoryValue(),
    });

    const trendQuery = useQuery({
        queryKey: ['reports', 'stock-movements', { groupBy, rangeDays }],
        queryFn: () => {
            const toDate = new Date();
            const fromDate = new Date();
            fromDate.setDate(fromDate.getDate() - rangeDays);
            return reportsApi.stockMovements({
                groupBy,
                fromDate: fromDate.toISOString(),
                toDate: toDate.toISOString(),
            });
        },
    });

    const lowStockQuery = useQuery({
        queryKey: ['reports', 'low-stock'],
        queryFn: () => reportsApi.lowStock(20),
    });

    const stats = dashboardQuery.data?.stats;

    const statCards = useMemo(() => {
        if (!stats) return [];
        return [
            {
                icon: DollarSign,
                label: t('stats.inventoryValue'),
                value: formatNumber(stats.totalInventoryValue, locale),
                tone: 'default' as const,
            },
            {
                icon: Boxes,
                label: t('stats.totalQuantity'),
                value: formatNumber(stats.totalQuantityInStock, locale),
                tone: 'default' as const,
            },
            {
                icon: AlertTriangle,
                label: t('stats.lowStock'),
                value: formatNumber(stats.lowStockCount, locale),
                tone: stats.lowStockCount > 0 ? ('warning' as const) : ('success' as const),
            },
            {
                icon: PackageX,
                label: t('stats.outOfStock'),
                value: formatNumber(stats.outOfStockCount, locale),
                tone: stats.outOfStockCount > 0 ? ('destructive' as const) : ('success' as const),
            },
        ];
    }, [stats, locale, t]);

    const secondaryStats = useMemo(() => {
        if (!stats) return [];
        return [
            { icon: Package, label: t('stats.products'), value: formatNumber(stats.totalProducts, locale) },
            { icon: Layers, label: t('stats.variants'), value: formatNumber(stats.totalVariants, locale) },
            { icon: Warehouse, label: t('stats.warehouses'), value: formatNumber(stats.totalWarehouses, locale) },
            { icon: FolderTree, label: t('stats.categories'), value: formatNumber(stats.totalCategories, locale) },
        ];
    }, [stats, locale, t]);

    return (
        <div className="space-y-6">
            <PageHeader title={t('title')} description={t('description')} />

            {/* Primary stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((s, i) => (
                    <StatCard key={i} {...s} />
                ))}
            </div>

            {/* Secondary stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {secondaryStats.map((s, i) => (
                    <StatCard key={i} {...s} />
                ))}
            </div>

            {/* Charts: warehouse + category */}
            <div className="grid gap-4 lg:grid-cols-2">
                <WarehouseValueChart data={valueQuery.data?.byWarehouse ?? []} />
                <CategoryValueChart data={valueQuery.data?.byCategory ?? []} />
            </div>

            {/* Movement trend with controls */}
            <div className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-lg font-semibold">{t('tabs.trends')}</h2>
                    <div className="flex flex-wrap gap-2">
                        <div className="inline-flex rounded-md border p-1 gap-1">
                            <Button
                                size="sm"
                                variant={groupBy === 'day' ? 'default' : 'ghost'}
                                onClick={() => setGroupBy('day')}
                            >
                                {t('trend.groupByDay')}
                            </Button>
                            <Button
                                size="sm"
                                variant={groupBy === 'week' ? 'default' : 'ghost'}
                                onClick={() => setGroupBy('week')}
                            >
                                {t('trend.groupByWeek')}
                            </Button>
                        </div>
                        <div className="inline-flex rounded-md border p-1 gap-1">
                            <Button
                                size="sm"
                                variant={rangeDays === 7 ? 'default' : 'ghost'}
                                onClick={() => setRangeDays(7)}
                            >
                                {t('trend.last7Days')}
                            </Button>
                            <Button
                                size="sm"
                                variant={rangeDays === 30 ? 'default' : 'ghost'}
                                onClick={() => setRangeDays(30)}
                            >
                                {t('trend.last30Days')}
                            </Button>
                            <Button
                                size="sm"
                                variant={rangeDays === 90 ? 'default' : 'ghost'}
                                onClick={() => setRangeDays(90)}
                            >
                                {t('trend.last90Days')}
                            </Button>
                        </div>
                    </div>
                </div>
                <MovementTrendChart data={trendQuery.data ?? []} groupBy={groupBy} />
            </div>

            {/* Low stock table */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">{t('lowStock.title')}</h2>
                        <p className="text-sm text-muted-foreground">
                            {t('lowStock.description')}
                        </p>
                    </div>
                </div>
                <div className="rounded-lg border overflow-x-auto">
                    {lowStockQuery.data && lowStockQuery.data.length === 0 ? (
                        <div className="py-12 text-center text-sm text-muted-foreground">
                            {t('lowStock.empty')}
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('lowStock.columns.product')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('lowStock.columns.warehouse')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('lowStock.columns.quantity')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('lowStock.columns.minStock')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('lowStock.columns.deficit')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {lowStockQuery.data?.map((item) => (
                                    <tr key={item.inventoryId} className="border-t hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <div className="font-medium">{item.productName}</div>
                                            <div className="text-xs text-muted-foreground font-mono" dir="ltr">
                                                {item.variantSku}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>{item.warehouseName}</div>
                                            {item.locationCode && (
                                                <div className="text-xs text-muted-foreground">
                                                    {item.locationCode}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 font-mono">{item.quantity}</td>
                                        <td className="px-4 py-3 font-mono text-muted-foreground">
                                            {item.minStock}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant="destructive">{item.deficit}</Badge>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Recent movements */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{t('recentMovements.title')}</h2>
                    <Link href="/movements">
                        <Button variant="ghost" size="sm">
                            {t('recentMovements.viewAll')}
                        </Button>
                    </Link>
                </div>
                <div className="rounded-lg border overflow-x-auto">
                    {dashboardQuery.data?.recentMovements.length === 0 ? (
                        <div className="py-12 text-center text-sm text-muted-foreground">
                            {t('recentMovements.empty')}
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('recentMovements.columns.type')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('recentMovements.columns.product')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('recentMovements.columns.warehouse')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('recentMovements.columns.quantity')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {dashboardQuery.data?.recentMovements.map((m) => (
                                    <tr key={m.id} className="border-t hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant={
                                                    m.type === 'IN'
                                                        ? 'default'
                                                        : m.type === 'OUT'
                                                            ? 'destructive'
                                                            : 'secondary'
                                                }
                                            >
                                                {m.type}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium">{m.productName}</div>
                                            <div className="text-xs text-muted-foreground font-mono" dir="ltr">
                                                {m.variantSku}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">{m.warehouseName}</td>
                                        <td className="px-4 py-3 font-mono">{m.quantity}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}