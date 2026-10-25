// src/app/[locale]/(dashboard)/categories/page.tsx
'use client';

import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { FolderTree, Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
    CategoryFormDialog,
    type CategoryEditTarget,
} from './category-form-dialog';
import { categoriesApi, flattenTree } from '@/lib/api/categories';
import { extractError } from '@/lib/errors';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface FlatCategory {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
    depth: number;
}

export default function CategoriesPage() {
    const t = useTranslations('categories');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<CategoryEditTarget | null>(null);

    const query = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesApi.list(),
    });

    const flat = useMemo<FlatCategory[]>(() => {
        if (!query.data) return [];
        return flattenTree(query.data);
    }, [query.data]);

    const removeMutation = useMutation({
        mutationFn: (id: string) => categoriesApi.remove(id),
        onSuccess: () => {
            toast.success(t('toast.deleted'));
            queryClient.invalidateQueries({ queryKey: ['categories'] });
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

    function handleEdit(c: FlatCategory) {
        setEditing({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId });
        setDialogOpen(true);
    }

    const columns: Column<FlatCategory>[] = [
        {
            key: 'name',
            header: t('columns.name'),
            render: (c) => (
                <div
                    className="flex items-center gap-2"
                    style={{ paddingInlineStart: `${c.depth * 20}px` }}
                >
                    {c.depth > 0 && (
                        <span className="text-muted-foreground">└</span>
                    )}
                    <span className="font-medium">{c.name}</span>
                </div>
            ),
        },
        {
            key: 'slug',
            header: t('columns.slug'),
            render: (c) => (
                <span className="font-mono text-sm text-muted-foreground">{c.slug}</span>
            ),
        },
        {
            key: 'actions',
            header: '',
            className: 'w-[100px]',
            render: (c) => (
                <div className="flex items-center gap-1 justify-end">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(c)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <ConfirmDialog
                        trigger={
                            <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        }
                        title={t('confirmDelete.title')}
                        description={t('confirmDelete.description', { name: c.name })}
                        confirmText={t('confirmDelete.confirm')}
                        cancelText={t('confirmDelete.cancel')}
                        destructive
                        onConfirm={async () => {
                            await removeMutation.mutateAsync(c.id);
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
                data={flat}
                rowKey={(c) => c.id}
                loading={query.isLoading}
                empty={{
                    icon: FolderTree,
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

            <CategoryFormDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                category={editing}
            />
        </div>
    );
}