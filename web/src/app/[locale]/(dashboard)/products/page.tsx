// src/app/[locale]/(dashboard)/products/page.tsx
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
    Package,
    Plus,
    Pencil,
    Trash2,
    Search,
    ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
    ProductFormDialog,
    type ProductEditTarget,
} from './product-form-dialog';
import { productsApi, type ProductListItem } from '@/lib/api/products';
import { categoriesApi, flattenTree } from '@/lib/api/categories';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { usePagination } from '@/lib/hooks/use-pagination';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { extractError } from '@/lib/errors';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';

export default function ProductsPage() {
    const t = useTranslations('products');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebouncedValue(search, 300);
    const { page, limit, setPage } = usePagination();
    const [categoryId, setCategoryId] = useState<string>('');
    const [status, setStatus] = useState<string>('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<ProductEditTarget | null>(null);

    const isActiveFilter: boolean | undefined =
        status === 'active' ? true : status === 'inactive' ? false : undefined;

    const query = useQuery({
        queryKey: [
            'products',
            { page, limit, search: debouncedSearch, categoryId, isActive: isActiveFilter },
        ],
        queryFn: () =>
            productsApi.list({
                page,
                limit,
                ...(debouncedSearch && { search: debouncedSearch }),
                ...(categoryId && { categoryId }),
                ...(isActiveFilter !== undefined && { isActive: isActiveFilter }),
            }),
    });

    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesApi.list(),
    });

    const categories = categoriesQuery.data
        ? flattenTree(categoriesQuery.data)
        : [];

    const removeMutation = useMutation({
        mutationFn: (id: string) => productsApi.remove(id),
        onSuccess: () => {
            toast.success(t('toast.deleted'));
            queryClient.invalidateQueries({ queryKey: ['products'] });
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

    function handleEdit(p: ProductListItem) {
        setEditing({
            id: p.id,
            name: p.name,
            slug: p.slug,
            brand: p.brand,
            description: null,
            isActive: p.isActive,
            categoryId: p.category?.id ?? null,
            unitId: p.unit?.id ?? null,
        });
        setDialogOpen(true);
    }

    const columns: Column<ProductListItem>[] = [
        {
            key: 'image',
            header: '',
            className: 'w-[60px]',
            render: (p) =>
                p.images[0] ? (
                    <div className="h-10 w-10 rounded-md overflow-hidden border bg-muted">
                        <img
                            src={p.images[0].url}
                            alt={p.images[0].alt ?? p.name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                        />
                    </div>
                ) : (
                    <div className="h-10 w-10 rounded-md border bg-muted flex items-center justify-center">
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                ),
        },
        {
            key: 'name',
            header: t('columns.name'),
            render: (p) => (
                <div>
                    <Link
                        href={`/products/${p.id}`}
                        className="font-medium hover:underline"
                    >
                        {p.name}
                    </Link>
                    {p.brand && (
                        <p className="text-xs text-muted-foreground">{p.brand}</p>
                    )}
                </div>
            ),
        },
        {
            key: 'category',
            header: t('columns.category'),
            render: (p) => (
                <span className="text-sm text-muted-foreground">
                    {p.category?.name ?? '—'}
                </span>
            ),
        },
        {
            key: 'variants',
            header: t('columns.variants'),
            render: (p) => (
                <Badge variant="outline">
                    {t('variantsCount', { count: p._count.variants })}
                </Badge>
            ),
        },
        {
            key: 'status',
            header: t('columns.status'),
            render: (p) => (
                <Badge variant={p.isActive ? 'default' : 'secondary'}>
                    {p.isActive ? t('status.active') : t('status.inactive')}
                </Badge>
            ),
        },
        {
            key: 'actions',
            header: '',
            className: 'w-[140px]',
            render: (p) => (
                <div className="flex items-center gap-1 justify-end">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <ConfirmDialog
                        trigger={
                            <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        }
                        title={t('confirmDelete.title')}
                        description={t('confirmDelete.description', { name: p.name })}
                        confirmText={t('confirmDelete.confirm')}
                        destructive
                        onConfirm={async () => {
                            await removeMutation.mutateAsync(p.id);
                        }}
                    />
                    <Link href={`/products/${p.id}`}>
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
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm min-w-[160px]"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                >
                    <option value="">{t('allCategories')}</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {'—'.repeat(c.depth)} {c.name}
                        </option>
                    ))}
                </select>
                <select
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm min-w-[140px]"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="">{t('allStatuses')}</option>
                    <option value="active">{t('activeOnly')}</option>
                    <option value="inactive">{t('inactiveOnly')}</option>
                </select>
            </div>

            <DataTable
                columns={columns}
                data={query.data?.items ?? []}
                rowKey={(p) => p.id}
                loading={query.isLoading}
                meta={query.data?.meta}
                onPageChange={setPage}
                empty={{
                    icon: Package,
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

            <ProductFormDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                product={editing}
            />
        </div>
    );
}