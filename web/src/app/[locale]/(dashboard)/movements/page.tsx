// src/app/[locale]/(dashboard)/movements/page.tsx
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { ArrowLeftRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type Column } from '@/components/shared/data-table';
import { inventoryApi } from '@/lib/api/inventory';
import { warehousesApi } from '@/lib/api/warehouses';
import { usePagination } from '@/lib/hooks/use-pagination';
import {
    ALL_REASONS,
    MOVEMENT_TYPES,
    type AllReason,
    type MovementType,
} from '@/lib/constants/inventory';
import type { MovementRow } from '@/types/inventory';

const TYPE_VARIANT: Record<MovementRow['type'], 'default' | 'secondary' | 'destructive' | 'outline'> = {
    IN: 'default',
    OUT: 'destructive',
    TRANSFER: 'secondary',
    ADJUSTMENT: 'outline',
};

export default function MovementsPage() {
    const t = useTranslations('movements');
    const { page, limit, setPage } = usePagination();
    const [warehouseId, setWarehouseId] = useState('');
    const [type, setType] = useState<string>('');
    const [reason, setReason] = useState<string>('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const query = useQuery({
        queryKey: [
            'movements',
            { page, limit, warehouseId, type, reason, fromDate, toDate },
        ],
        queryFn: () =>
            inventoryApi.movements({
                page,
                limit,
                ...(warehouseId && { warehouseId }),
                ...(type && { type: type as MovementType }),
                ...(reason && { reason: reason as AllReason }),
                ...(fromDate && { fromDate }),
                ...(toDate && { toDate }),
            }),
    });

    const warehousesQuery = useQuery({
        queryKey: ['warehouses', 'all'],
        queryFn: () => warehousesApi.list({ limit: 100 }),
    });

    const columns: Column<MovementRow>[] = [
        {
            key: 'date',
            header: t('columns.date'),
            render: (m) => (
                <span className="text-sm text-muted-foreground" dir="ltr">
                    {new Date(m.createdAt).toLocaleString('fa-IR', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                    })}
                </span>
            ),
        },
        {
            key: 'type',
            header: t('columns.type'),
            render: (m) => (
                <Badge variant={TYPE_VARIANT[m.type]}>{t(`types.${m.type}`)}</Badge>
            ),
        },
        {
            key: 'product',
            header: t('columns.product'),
            render: (m) => (
                <div>
                    <div className="font-medium">{m.variant.product.name}</div>
                    <div className="text-xs text-muted-foreground font-mono" dir="ltr">
                        {m.variant.sku}
                    </div>
                </div>
            ),
        },
        {
            key: 'warehouse',
            header: t('columns.warehouse'),
            render: (m) => (
                <div>
                    <div className="text-sm">{m.warehouse.name}</div>
                    {m.location && (
                        <div className="text-xs text-muted-foreground">{m.location.code}</div>
                    )}
                </div>
            ),
        },
        {
            key: 'quantity',
            header: t('columns.quantity'),
            render: (m) => (
                <span className="font-mono font-medium">{m.quantity}</span>
            ),
        },
        {
            key: 'reason',
            header: t('columns.reason'),
            render: (m) => (
                <span className="text-sm text-muted-foreground">
                    {t(`reasons.${m.reason}`)}
                </span>
            ),
        },
        {
            key: 'user',
            header: t('columns.user'),
            render: (m) => (
                <span className="text-sm text-muted-foreground">
                    {m.createdBy.fullName ?? m.createdBy.email}
                </span>
            ),
        },
        {
            key: 'note',
            header: t('columns.note'),
            render: (m) => (
                <span className="text-sm text-muted-foreground">{m.note ?? '—'}</span>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader title={t('title')} description={t('description')} />

            <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <select
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm min-w-[160px]"
                        value={warehouseId}
                        onChange={(e) => {
                            setWarehouseId(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">{t('filters.allWarehouses')}</option>
                        {warehousesQuery.data?.items.map((w) => (
                            <option key={w.id} value={w.id}>
                                {w.name}
                            </option>
                        ))}
                    </select>

                    <select
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm min-w-[140px]"
                        value={type}
                        onChange={(e) => {
                            setType(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">{t('filters.allTypes')}</option>
                        {MOVEMENT_TYPES.map((mt) => (
                            <option key={mt} value={mt}>
                                {t(`types.${mt}`)}
                            </option>
                        ))}
                    </select>

                    <select
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm min-w-[140px]"
                        value={reason}
                        onChange={(e) => {
                            setReason(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">{t('filters.allReasons')}</option>
                        {ALL_REASONS.map((r) => (
                            <option key={r} value={r}>
                                {t(`reasons.${r}`)}
                            </option>
                        ))}
                    </select>

                    <Input
                        type="date"
                        className="max-w-[180px]"
                        dir="ltr"
                        value={fromDate}
                        onChange={(e) => {
                            setFromDate(e.target.value);
                            setPage(1);
                        }}
                        placeholder={t('filters.fromDate')}
                    />
                    <Input
                        type="date"
                        className="max-w-[180px]"
                        dir="ltr"
                        value={toDate}
                        onChange={(e) => {
                            setToDate(e.target.value);
                            setPage(1);
                        }}
                        placeholder={t('filters.toDate')}
                    />
                </div>
            </div>

            <DataTable
                columns={columns}
                data={query.data?.items ?? []}
                rowKey={(m) => m.id}
                loading={query.isLoading}
                meta={query.data?.meta}
                onPageChange={setPage}
                empty={{
                    icon: ArrowLeftRight,
                    title: t('empty.title'),
                    description: t('empty.description'),
                }}
            />
        </div>
    );
}