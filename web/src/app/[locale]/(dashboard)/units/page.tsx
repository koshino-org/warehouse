// src/app/[locale]/(dashboard)/units/page.tsx
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Ruler, Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { UnitFormDialog } from './unit-form-dialog';
import { unitsApi, type Unit } from '@/lib/api/units';
import { extractError } from '@/lib/errors';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

export default function UnitsPage() {
    const t = useTranslations('units');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Unit | null>(null);

    const query = useQuery({
        queryKey: ['units'],
        queryFn: () => unitsApi.list(),
    });

    const removeMutation = useMutation({
        mutationFn: (id: string) => unitsApi.remove(id),
        onSuccess: () => {
            toast.success(t('toast.deleted'));
            queryClient.invalidateQueries({ queryKey: ['units'] });
        },
        onError: (err) => {
            const { code } = extractError(err);
            if (code === 'CONFLICT') {
                toast.error(t('toast.cannotDeleteHasDeps'));
            } else {
                toast.error(translate(err));
            }
        },
    });

    function handleCreate() {
        setEditing(null);
        setDialogOpen(true);
    }

    function handleEdit(u: Unit) {
        setEditing(u);
        setDialogOpen(true);
    }

    const columns: Column<Unit>[] = [
        {
            key: 'name',
            header: t('columns.name'),
            render: (u) => <span className="font-medium">{u.name}</span>,
        },
        {
            key: 'symbol',
            header: t('columns.symbol'),
            render: (u) => (
                <span className="font-mono text-sm text-muted-foreground" dir="ltr">
                    {u.symbol}
                </span>
            ),
        },
        {
            key: 'actions',
            header: '',
            className: 'w-[100px]',
            render: (u) => (
                <div className="flex items-center gap-1 justify-end">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(u)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <ConfirmDialog
                        trigger={
                            <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        }
                        title={t('confirmDelete.title')}
                        description={t('confirmDelete.description', { name: u.name })}
                        confirmText={t('confirmDelete.confirm')}
                        destructive
                        onConfirm={async () => {
                            await removeMutation.mutateAsync(u.id);
                        }}
                    />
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

            <DataTable
                columns={columns}
                data={query.data ?? []}
                rowKey={(u) => u.id}
                loading={query.isLoading}
                empty={{
                    icon: Ruler,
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

            <UnitFormDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                unit={editing}
            />
        </div>
    );
}