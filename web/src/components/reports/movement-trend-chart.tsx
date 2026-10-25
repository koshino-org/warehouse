// src/components/reports/movement-trend-chart.tsx
'use client';

import {
    Area,
    AreaChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { TrendingUp } from 'lucide-react';
import { formatNumber, formatShortDate } from '@/lib/utils/format';
import type { MovementPeriod } from '@/types/reports';
import { ValueType } from 'recharts/types/component/DefaultTooltipContent';

interface MovementTrendChartProps {
    data: MovementPeriod[];
    groupBy: 'day' | 'week';
}

function formatTooltipValue(value: ValueType | undefined, locale: string): string {
    if (value === undefined || value === null) return '';
    if (Array.isArray(value)) {
        return value.map((v) => formatNumber(Number(v), locale)).join(' – ');
    }
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? formatNumber(n, locale) : String(value);
}

export function MovementTrendChart({ data, groupBy }: MovementTrendChartProps) {
    const t = useTranslations('reports');
    const locale = useLocale();

    if (data.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>{t('charts.movementTrend')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <EmptyState icon={TrendingUp} title={t('charts.noMovements')} />
                </CardContent>
            </Card>
        );
    }

    const chartData = data.map((d) => ({
        date: d.date,
        label: formatShortDate(d.date, locale),
        in: d.inQuantity,
        out: d.outQuantity,
        transfer: d.transferCount,
    }));

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('charts.movementTrend')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div dir="ltr" className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            margin={{ top: 8, right: 24, bottom: 8, left: 8 }}
                        >
                            <defs>
                                <linearGradient id="g-in" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="g-out" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                            <XAxis
                                dataKey="label"
                                className="text-xs"
                                interval={groupBy === 'week' ? 0 : 'preserveStartEnd'}
                            />
                            <YAxis
                                tickFormatter={(v) => formatNumber(v, locale)}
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
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Area
                                type="monotone"
                                dataKey="in"
                                name={t('charts.legend.in')}
                                stroke="#10b981"
                                fill="url(#g-in)"
                                strokeWidth={2}
                            />
                            <Area
                                type="monotone"
                                dataKey="out"
                                name={t('charts.legend.out')}
                                stroke="#ef4444"
                                fill="url(#g-out)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}