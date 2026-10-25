// src/app/[locale]/(dashboard)/dashboard/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import {
    DollarSign,
    Boxes,
    AlertTriangle,
    PackageX,
    Plus,
    ArrowLeftRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/reports/stat-card';
import { reportsApi } from '@/lib/api/reports';
import { formatNumber } from '@/lib/utils/format';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Link } from '@/i18n/navigation';

export default function DashboardHome() {
    const t = useTranslations('reports');
    const tDash = useTranslations('dashboard');
    const tInv = useTranslations('inventory');
    const tProd = useTranslations('products');
    const tNav = useTranslations('nav');
    const locale = useLocale();
    const user = useAuthStore((s) => s.user);
    const activeTenant = useAuthStore((s) => s.activeTenant);

    const dashboardQuery = useQuery({
        queryKey: ['reports', 'dashboard'],
        queryFn: () => reportsApi.dashboard(10),
    });

    const stats = dashboardQuery.data?.stats;

    if (!activeTenant) return null;

    return (
        <div className="space-y-6">
            <PageHeader
                title={tDash('greeting', { name: user?.fullName ?? user?.email ?? '' })}
                description={t('description')}
                action={
                    <div className="flex flex-wrap gap-2">
                        <Link href="/inventory">
                            <Button>
                                <Plus className="h-4 w-4 me-2" />
                                {tInv('stockIn')}
                            </Button>
                        </Link>
                        <Link href="/products">
                            <Button variant="outline">
                                <Plus className="h-4 w-4 me-2" />
                                {tProd('createButton')}
                            </Button>
                        </Link>
                    </div>
                }
            />

            {stats && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        icon={DollarSign}
                        label={t('stats.inventoryValue')}
                        value={formatNumber(stats.totalInventoryValue, locale)}
                    />
                    <StatCard
                        icon={Boxes}
                        label={t('stats.totalQuantity')}
                        value={formatNumber(stats.totalQuantityInStock, locale)}
                    />
                    <StatCard
                        icon={AlertTriangle}
                        label={t('stats.lowStock')}
                        value={formatNumber(stats.lowStockCount, locale)}
                        tone={stats.lowStockCount > 0 ? 'warning' : 'success'}
                    />
                    <StatCard
                        icon={PackageX}
                        label={t('stats.outOfStock')}
                        value={formatNumber(stats.outOfStockCount, locale)}
                        tone={stats.outOfStockCount > 0 ? 'destructive' : 'success'}
                    />
                </div>
            )}

            {/* Recent movements compact */}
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
                        <div className="py-10 text-center text-sm text-muted-foreground">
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

            {/* Quick actions */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Link href="/inventory">
                    <div className="rounded-lg border p-4 hover:bg-muted/30 transition cursor-pointer">
                        <Boxes className="h-6 w-6 mb-2 text-primary" />
                        <div className="font-medium">{tNav('inventory')}</div>
                    </div>
                </Link>
                <Link href="/movements">
                    <div className="rounded-lg border p-4 hover:bg-muted/30 transition cursor-pointer">
                        <ArrowLeftRight className="h-6 w-6 mb-2 text-primary" />
                        <div className="font-medium">{tNav('movements')}</div>
                    </div>
                </Link>
                <Link href="/reports">
                    <div className="rounded-lg border p-4 hover:bg-muted/30 transition cursor-pointer">
                        <Boxes className="h-6 w-6 mb-2 text-primary" />
                        <div className="font-medium">{tNav('reports')}</div>
                    </div>
                </Link>
            </div>
        </div>
    );
}