// src/app/[locale]/(dashboard)/inventory/page.tsx
'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Boxes, Plus, ArrowUpFromLine, ArrowDownToLine, ArrowLeftRight, SlidersHorizontal, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type Column } from '@/components/shared/data-table';
import { StockMovementDialog } from './stock-movement-dialog';
import { TransferDialog } from './transfer-dialog';
import { SetLimitsDialog } from './set-limits-dialog';
import { inventoryApi } from '@/lib/api/inventory';
import { warehousesApi } from '@/lib/api/warehouses';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { usePagination } from '@/lib/hooks/use-pagination';
import type { InventoryRow } from '@/types/inventory';

export default function InventoryPage() {
    const t = useTranslations('inventory');
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebouncedValue(search, 300);
    const [warehouseId, setWarehouseId] = useState('');
    const [lowStockOnly, setLowStockOnly] = useState(false);
    const { page, limit, setPage } = usePagination();

    const [stockInOpen, setStockInOpen] = useState(false);
    const [stockOutOpen, setStockOutOpen] = useState(false);
    const [transferOpen, setTransferOpen] = useState(false);
    const [limitsOpen, setLimitsOpen] = useState(false);
    const [limitsRow, setLimitsRow] = useState<InventoryRow | null>(null);

    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: [
            'inventory',
            { page, limit, search: debouncedSearch, warehouseId, lowStockOnly },
        ],
        queryFn: () =>
            inventoryApi.list({
                page,
                limit,
                ...(debouncedSearch && { search: debouncedSearch }),
                ...(warehouseId && { warehouseId }),
                ...(lowStockOnly && { lowStockOnly }),
            }),
    });

    const warehousesQuery = useQuery({
        queryKey: ['warehouses', 'all'],
        queryFn: () => warehousesApi.list({ limit: 100, isActive: true }),
    });

    const columns: Column<InventoryRow>[] = [
        {
            key: 'product',
            header: t('columns.product'),
            render: (r) => (
                <div>
                    <div className="font-medium">{r.variant.product.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">
                        {r.variant.sku}
                    </div>
                </div>
            ),
        },
        {
            key: 'warehouse',
            header: t('columns.warehouse'),
            render: (r) => (
                <div>
                    <div className="text-sm">{r.warehouse.name}</div>
                    <div className="text-xs text-muted-foreground">
                        {r.location ? r.location.code : t('noLocation')}
                    </div>
                </div>
            ),
        },
        {
            key: 'quantity',
            header: t('columns.quantity'),
            render: (r) => {
                const low = r.minStock > 0 && r.quantity <= r.minStock;
                return (
                    <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold">{r.quantity}</span>
                        {low && <Badge variant="destructive">{t('lowStockBadge')}</Badge>}
                    </div>
                );
            },
        },
        {
            key: 'reserved',
            header: t('columns.reserved'),
            render: (r) => <span className="font-mono text-muted-foreground">{r.reserved}</span>,
        },
        {
            key: 'available',
            header: t('columns.available'),
            render: (r) => (
                <span className="font-mono">{r.quantity - r.reserved}</span>
            ),
        },
        {
            key: 'limits',
            header: t('columns.limits'),
            render: (r) => (
                <span className="text-sm text-muted-foreground font-mono">
                    {r.minStock} / {r.maxStock ?? '∞'}
                </span>
            ),
        },
        {
            key: 'actions',
            header: '',
            className: 'w-[80px]',
            render: (r) => (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                        setLimitsRow(r);
                        setLimitsOpen(true);
                    }}
                    aria-label={t('setLimits')}
                >
                    <SlidersHorizontal className="h-4 w-4" />
                </Button>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                title={t('title')}
                description={t('description')}
                action={
                    <div className="flex flex-wrap gap-2">
                        <Button onClick={() => setStockInOpen(true)}>
                            <ArrowDownToLine className="h-4 w-4 me-2" />
                            {t('stockIn')}
                        </Button>
                        <Button variant="outline" onClick={() => setStockOutOpen(true)}>
                            <ArrowUpFromLine className="h-4 w-4 me-2" />
                            {t('stockOut')}
                        </Button>
                        <Button variant="outline" onClick={() => setTransferOpen(true)}>
                            <ArrowLeftRight className="h-4 w-4 me-2" />
                            {t('transfer')}
                        </Button>
                    </div>
                }
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t('searchPlaceholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="ps-9"
                    />
                </div>

                <select
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm min-w-[180px]"
                    value={warehouseId}
                    onChange={(e) => {
                        setWarehouseId(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">{t('allWarehouses')}</option>
                    {warehousesQuery.data?.items.map((w) => (
                        <option key={w.id} value={w.id}>
                            {w.name} ({w.code})
                        </option>
                    ))}
                </select>

                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-input"
                        checked={lowStockOnly}
                        onChange={(e) => {
                            setLowStockOnly(e.target.checked);
                            setPage(1);
                        }}
                    />
                    {t('lowStockOnly')}
                </label>
            </div>

            <DataTable
                columns={columns}
                data={query.data?.items ?? []}
                rowKey={(r) => r.id}
                loading={query.isLoading}
                meta={query.data?.meta}
                onPageChange={setPage}
                empty={{
                    icon: Boxes,
                    title: t('empty.title'),
                    description: t('empty.description'),
                    action: (
                        <Button onClick={() => setStockInOpen(true)}>
                            <ArrowDownToLine className="h-4 w-4 me-2" />
                            {t('stockIn')}
                        </Button>
                    ),
                }}
            />

            <StockMovementDialog
                open={stockInOpen}
                onOpenChange={setStockInOpen}
                direction="in"
            />
            <StockMovementDialog
                open={stockOutOpen}
                onOpenChange={setStockOutOpen}
                direction="out"
            />
            <TransferDialog open={transferOpen} onOpenChange={setTransferOpen} />
            <SetLimitsDialog
                open={limitsOpen}
                onOpenChange={setLimitsOpen}
                row={limitsRow}
            />
        </div>
    );
}