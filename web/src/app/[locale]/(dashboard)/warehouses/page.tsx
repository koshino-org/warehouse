// src/app/[locale]/(dashboard)/warehouses/page.tsx
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Warehouse as WarehouseIcon, Plus, Pencil, Trash2, Search, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { WarehouseFormDialog } from './warehouse-form-dialog';
import { warehousesApi } from '@/lib/api/warehouses';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { usePagination } from '@/lib/hooks/use-pagination';
import { Link } from '@/i18n/navigation';
import type { Warehouse } from '@/types/warehouse';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

export default function WarehousesPage() {
    const t = useTranslations('warehouses');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebouncedValue(search, 300);
    const { page, limit, setPage } = usePagination();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Warehouse | null>(null);

    const query = useQuery({
        queryKey: ['warehouses', { page, limit, search: debouncedSearch }],
        queryFn: () =>
            warehousesApi.list({
                page,
                limit,
                ...(debouncedSearch && { search: debouncedSearch }),
            }),
    });

    const removeMutation = useMutation({
        mutationFn: (id: string) => warehousesApi.remove(id),
        onSuccess: () => {
            toast.success(t('toast.deleted'));
            queryClient.invalidateQueries({ queryKey: ['warehouses'] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    function handleCreate() {
        setEditing(null);
        setDialogOpen(true);
    }

    function handleEdit(w: Warehouse) {
        setEditing(w);
        setDialogOpen(true);
    }

    const toggleActiveMutation = useMutation({
        mutationFn: (w: Warehouse) =>
            warehousesApi.update(w.id, { isActive: !w.isActive }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['warehouses'] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    const columns: Column<Warehouse>[] = [
        {
            key: 'code',
            header: t('columns.code'),
            render: (w) => <span className="font-mono text-sm">{w.code}</span>,
        },
        {
            key: 'name',
            header: t('columns.name'),
            render: (w) => (
                <Link
                    href={`/warehouses/${w.id}`}
                    className="font-medium hover:underline"
                >
                    {w.name}
                </Link>
            ),
        },
        {
            key: 'address',
            header: t('columns.address'),
            render: (w) => (
                <span className="text-muted-foreground text-sm">{w.address ?? '—'}</span>
            ),
        },
        {
            key: 'status',
            header: t('columns.status'),
            render: (w) => (
                <button
                    onClick={() => toggleActiveMutation.mutate(w)}
                    className="cursor-pointer"
                >
                    <Badge variant={w.isActive ? 'default' : 'secondary'}>
                        {w.isActive ? t('status.active') : t('status.inactive')}
                    </Badge>
                </button>
            ),
        },
        {
            key: 'actions',
            header: '',
            className: 'w-[140px]',
            render: (w) => (
                <div className="flex items-center gap-1 justify-end">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(w)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <ConfirmDialog
                        trigger={
                            <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        }
                        title={t('confirmDelete.title')}
                        description={t('confirmDelete.description', { name: w.name })}
                        confirmText={t('confirmDelete.confirm')}
                        destructive
                        onConfirm={async () => {
                            await removeMutation.mutateAsync(w.id);
                        }}
                    />
                    <Link href={`/warehouses/${w.id}`}>
                        <Button variant="ghost" size="icon">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                title={t('title')}
                description={t('description')}
                action={
                    <Button onClick={handleCreate}>
                        <Plus className="h-4 w-4 me-2" />
                        {t('createButton')}
                    </Button>
                }
            />

            <div className="relative max-w-sm">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder={t('searchPlaceholder')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="ps-9"
                />
            </div>

            <DataTable
                columns={columns}
                data={query.data?.items ?? []}
                rowKey={(w) => w.id}
                loading={query.isLoading}
                meta={query.data?.meta}
                onPageChange={setPage}
                empty={{
                    icon: WarehouseIcon,
                    title: t('empty.title'),
                    description: t('empty.description'),
                    action: (
                        <Button onClick={handleCreate}>
                            <Plus className="h-4 w-4 me-2" />
                            {t('createButton')}
                        </Button>
                    ),
                }}
            />

            <WarehouseFormDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                warehouse={editing}
            />
        </div>
    );
}