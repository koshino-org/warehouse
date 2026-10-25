// src/components/reports/value-charts.tsx
'use client';

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { BarChart3, PieChart as PieIcon } from 'lucide-react';
import { formatNumber } from '@/lib/utils/format';
import type {
    InventoryValueByCategory,
    InventoryValueByWarehouse,
} from '@/types/reports';
import { ValueType } from 'recharts/types/component/DefaultTooltipContent';

const COLORS = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#06b6d4',
    '#ec4899',
    '#f97316',
    '#14b8a6',
    '#6366f1',
];

interface WarehouseChartProps {
    data: InventoryValueByWarehouse[];
}

function formatTooltipValue(value: ValueType | undefined, locale: string): string {
    if (value === undefined || value === null) return '';
    if (Array.isArray(value)) {
        return value.map((v) => formatNumber(Number(v), locale)).join(' – ');
    }
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? formatNumber(n, locale) : String(value);
}

export function WarehouseValueChart({ data }: WarehouseChartProps) {
    const t = useTranslations('reports');
    const locale = useLocale();

    if (data.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>{t('charts.valueByWarehouse')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <EmptyState icon={BarChart3} title={t('charts.noWarehouses')} />
                </CardContent>
            </Card>
        );
    }

    const chartData = data.map((w) => ({
        name: w.warehouseName,
        value: w.totalValue,
        quantity: w.totalQuantity,
        itemCount: w.itemCount,
    }));

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('charts.valueByWarehouse')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div dir="ltr" className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            layout="vertical"
                            margin={{ top: 8, right: 24, bottom: 8, left: 8 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                            <XAxis
                                type="number"
                                tickFormatter={(v) => formatNumber(v, locale)}
                                className="text-xs"
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={100}
                                className="text-xs"
                            />
                            <Tooltip
                                formatter={(value) => formatTooltipValue(value, locale)}
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '0.5rem',
                                }}
                            />
                            <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}

interface CategoryChartProps {
    data: InventoryValueByCategory[];
}

export function CategoryValueChart({ data }: CategoryChartProps) {
    const t = useTranslations('reports');
    const locale = useLocale();

    if (data.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>{t('charts.valueByCategory')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <EmptyState icon={PieIcon} title={t('charts.noCategories')} />
                </CardContent>
            </Card>
        );
    }

    const chartData = data
        .filter((c) => c.totalValue > 0)
        .map((c) => ({
            name: c.categoryName ?? '—',
            value: c.totalValue,
        }));

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('charts.valueByCategory')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div dir="ltr" className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={80}
                                innerRadius={40}
                                paddingAngle={2}
                            >
                                {chartData.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value) => formatTooltipValue(value, locale)}
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '0.5rem',
                                }}
                            />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}