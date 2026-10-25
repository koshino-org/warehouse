// src/app/[locale]/(dashboard)/products/[id]/page.tsx
'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
    ArrowRight,
    Package,
    Plus,
    Pencil,
    Trash2,
    ImagePlus,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/shared/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { VariantFormDialog } from './variant-form-dialog';
import { ImageFormDialog } from './image-form-dialog';
import { productsApi, type ProductVariant, type ProductImage } from '@/lib/api/products';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { extractError } from '@/lib/errors';
import { Link } from '@/i18n/navigation';

export default function ProductDetailPage() {
    const t = useTranslations('productDetail');
    const tProduct = useTranslations('products');
    const translate = useErrorTranslator();
    const params = useParams<{ id: string }>();
    const productId = params.id;
    const queryClient = useQueryClient();

    const [variantDialogOpen, setVariantDialogOpen] = useState(false);
    const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
    const [imageDialogOpen, setImageDialogOpen] = useState(false);

    const query = useQuery({
        queryKey: ['product', productId],
        queryFn: () => productsApi.get(productId),
    });

    const removeVariant = useMutation({
        mutationFn: (variantId: string) => productsApi.removeVariant(variantId),
        onSuccess: () => {
            toast.success(t('toast.variantDeleted'));
            queryClient.invalidateQueries({ queryKey: ['product', productId] });
        },
        onError: (err) => {
            const { code } = extractError(err);
            if (code === 'CONFLICT') {
                toast.error(t('toast.cannotDeleteVariantHasDeps'));
            } else {
                toast.error(translate(err));
            }
        },
    });

    const removeImage = useMutation({
        mutationFn: (imageId: string) =>
            productsApi.removeImage(productId, imageId),
        onSuccess: () => {
            toast.success(t('toast.imageRemoved'));
            queryClient.invalidateQueries({ queryKey: ['product', productId] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    if (query.isLoading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }

    if (query.isError || !query.data) {
        return (
            <div className="py-16 text-center">
                <p className="text-destructive">{tProduct('empty.title')}</p>
                <Link href="/products" className="text-primary hover:underline mt-2 inline-block">
                    {t('backToList')}
                </Link>
            </div>
        );
    }

    const product = query.data;
    const nextImagePosition = product.images.length;

    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/products"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
                >
                    <ArrowRight className="h-4 w-4" />
                    {t('backToList')}
                </Link>
                <PageHeader
                    title={product.name}
                    description={product.brand ?? product.slug}
                />
            </div>

            {/* Info cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">
                            {t('category')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>{product.category?.name ?? '—'}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">
                            {t('unit')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>
                            {product.unit
                                ? `${product.unit.name} (${product.unit.symbol})`
                                : '—'}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">
                            {t('status')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Badge variant={product.isActive ? 'default' : 'secondary'}>
                            {product.isActive
                                ? tProduct('status.active')
                                : tProduct('status.inactive')}
                        </Badge>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">
                            {t('variantsTitle')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{product.variants.length}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Description */}
            {product.description && (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('description')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {product.description}
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Variants */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                        <CardTitle>{t('variantsTitle')}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {t('variantsDescription')}
                        </p>
                    </div>
                    <Button
                        size="sm"
                        onClick={() => {
                            setEditingVariant(null);
                            setVariantDialogOpen(true);
                        }}
                    >
                        <Plus className="h-4 w-4 me-2" />
                        {t('addVariant')}
                    </Button>
                </CardHeader>
                <CardContent>
                    {product.variants.length === 0 ? (
                        <EmptyState
                            icon={Package}
                            title={t('noVariants')}
                            description={t('noVariantsDescription')}
                            action={
                                <Button
                                    onClick={() => {
                                        setEditingVariant(null);
                                        setVariantDialogOpen(true);
                                    }}
                                >
                                    <Plus className="h-4 w-4 me-2" />
                                    {t('addVariant')}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="rounded-lg border overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('variantColumns.sku')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('variantColumns.name')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('variantColumns.barcode')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('variantColumns.costPrice')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('variantColumns.salePrice')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('variantColumns.status')}
                                        </th>
                                        <th className="h-10 px-4 w-[100px]"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {product.variants.map((v) => (
                                        <tr key={v.id} className="border-t hover:bg-muted/30">
                                            <td className="px-4 py-3 font-mono">{v.sku}</td>
                                            <td className="px-4 py-3">{v.name ?? '—'}</td>
                                            <td className="px-4 py-3 font-mono text-xs">
                                                {v.barcode ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-sm">
                                                {v.costPrice ? Number(v.costPrice).toFixed(2) : '—'}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-sm">
                                                {v.salePrice ? Number(v.salePrice).toFixed(2) : '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant={v.isActive ? 'default' : 'secondary'}>
                                                    {v.isActive
                                                        ? tProduct('status.active')
                                                        : tProduct('status.inactive')}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1 justify-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => {
                                                            setEditingVariant(v);
                                                            setVariantDialogOpen(true);
                                                        }}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <ConfirmDialog
                                                        trigger={
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="text-destructive"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        }
                                                        title={t('confirmDeleteVariant.title')}
                                                        description={t('confirmDeleteVariant.description', {
                                                            sku: v.sku,
                                                        })}
                                                        confirmText={t('confirmDeleteVariant.confirm')}
                                                        destructive
                                                        onConfirm={async () => {
                                                            await removeVariant.mutateAsync(v.id);
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Images */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                        <CardTitle>{t('imagesTitle')}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {t('imagesDescription')}
                        </p>
                    </div>
                    <Button size="sm" onClick={() => setImageDialogOpen(true)}>
                        <ImagePlus className="h-4 w-4 me-2" />
                        {t('addImage')}
                    </Button>
                </CardHeader>
                <CardContent>
                    {product.images.length === 0 ? (
                        <EmptyState
                            icon={ImagePlus}
                            title={t('noImages')}
                            description={t('noImagesDescription')}
                            action={
                                <Button onClick={() => setImageDialogOpen(true)}>
                                    <ImagePlus className="h-4 w-4 me-2" />
                                    {t('addImage')}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {product.images.map((img) => (
                                <div
                                    key={img.id}
                                    className="relative group rounded-lg overflow-hidden border bg-muted aspect-square"
                                >
                                    <img
                                        src={img.url}
                                        alt={img.alt ?? product.name}
                                        className="h-full w-full object-cover"
                                        loading="lazy"
                                    />
                                    <ConfirmDialog
                                        trigger={
                                            <button
                                                type="button"
                                                className="absolute top-1 end-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                                aria-label={t('confirmDeleteImage.title')}
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        }
                                        title={t('confirmDeleteImage.title')}
                                        description={t('confirmDeleteImage.description')}
                                        confirmText={t('confirmDeleteImage.confirm')}
                                        destructive
                                        onConfirm={async () => {
                                            await removeImage.mutateAsync(img.id);
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <VariantFormDialog
                open={variantDialogOpen}
                onOpenChange={setVariantDialogOpen}
                productId={productId}
                variant={editingVariant}
            />

            <ImageFormDialog
                open={imageDialogOpen}
                onOpenChange={setImageDialogOpen}
                productId={productId}
                nextPosition={nextImagePosition}
            />
        </div>
    );
}