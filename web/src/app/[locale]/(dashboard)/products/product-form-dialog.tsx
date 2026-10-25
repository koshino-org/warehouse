// src/app/[locale]/(dashboard)/products/product-form-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { productsApi } from '@/lib/api/products';
import { categoriesApi, flattenTree } from '@/lib/api/categories';
import { unitsApi } from '@/lib/api/units';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { useRouter } from '@/i18n/navigation';

export interface ProductEditTarget {
    id: string;
    name: string;
    slug: string;
    brand: string | null;
    description: string | null;
    isActive: boolean;
    categoryId: string | null;
    unitId: string | null;
}

interface ProductFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product?: ProductEditTarget | null;
}

export function ProductFormDialog({
    open,
    onOpenChange,
    product,
}: ProductFormDialogProps) {
    const t = useTranslations('products');
    const translate = useErrorTranslator();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const isEdit = !!product;

    const schema = z.object({
        name: z.string().min(2, t('validation.nameMin')).max(200),
        slug: z
            .string()
            .min(2, t('validation.slugRequired'))
            .max(120)
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, t('validation.slugFormat')),
        brand: z.string().max(120).optional().or(z.literal('')),
        description: z.string().max(5000).optional().or(z.literal('')),
        categoryId: z.string().optional().or(z.literal('')),
        unitId: z.string().optional().or(z.literal('')),
        isActive: z.boolean(),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: '',
            slug: '',
            brand: '',
            description: '',
            categoryId: '',
            unitId: '',
            isActive: true,
        },
    });

    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesApi.list(),
        enabled: open,
    });

    const unitsQuery = useQuery({
        queryKey: ['units'],
        queryFn: () => unitsApi.list(),
        enabled: open,
    });

    const categories = categoriesQuery.data
        ? flattenTree(categoriesQuery.data)
        : [];

    useEffect(() => {
        if (open) {
            form.reset({
                name: product?.name ?? '',
                slug: product?.slug ?? '',
                brand: product?.brand ?? '',
                description: product?.description ?? '',
                categoryId: product?.categoryId ?? '',
                unitId: product?.unitId ?? '',
                isActive: product?.isActive ?? true,
            });
        }
    }, [open, product, form]);

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            if (isEdit && product) {
                await productsApi.update(product.id, {
                    name: values.name,
                    slug: values.slug,
                    brand: values.brand || null,
                    description: values.description || null,
                    categoryId: values.categoryId || null,
                    unitId: values.unitId || null,
                    isActive: values.isActive,
                });
                toast.success(t('toast.updated'));
                await queryClient.invalidateQueries({ queryKey: ['products'] });
                await queryClient.invalidateQueries({ queryKey: ['product', product.id] });
                onOpenChange(false);
            } else {
                const created = await productsApi.create({
                    name: values.name,
                    slug: values.slug,
                    ...(values.brand && { brand: values.brand }),
                    ...(values.description && { description: values.description }),
                    ...(values.categoryId && { categoryId: values.categoryId }),
                    ...(values.unitId && { unitId: values.unitId }),
                    isActive: values.isActive,
                });
                toast.success(t('toast.created'));
                await queryClient.invalidateQueries({ queryKey: ['products'] });
                onOpenChange(false);
                router.push(`/products/${created.id}`);
            }
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? t('form.editTitle') : t('form.createTitle')}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit ? t('form.editDescription') : t('form.createDescription')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="p-name">{t('form.name')}</Label>
                            <Input
                                id="p-name"
                                placeholder={t('form.namePlaceholder')}
                                {...form.register('name')}
                            />
                            {form.formState.errors.name && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="p-slug">{t('form.slug')}</Label>
                            <Input
                                id="p-slug"
                                dir="ltr"
                                placeholder={t('form.slugPlaceholder')}
                                {...form.register('slug')}
                            />
                            {form.formState.errors.slug && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.slug.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="p-brand">{t('form.brand')}</Label>
                            <Input
                                id="p-brand"
                                placeholder={t('form.brandPlaceholder')}
                                {...form.register('brand')}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="p-category">{t('form.category')}</Label>
                            <select
                                id="p-category"
                                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                {...form.register('categoryId')}
                            >
                                <option value="">{t('form.categoryPlaceholder')}</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {'—'.repeat(c.depth)} {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="p-unit">{t('form.unit')}</Label>
                            <select
                                id="p-unit"
                                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                {...form.register('unitId')}
                            >
                                <option value="">{t('form.unitPlaceholder')}</option>
                                {unitsQuery.data?.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} ({u.symbol})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2 flex items-center gap-2 pt-6">
                            <input
                                id="p-active"
                                type="checkbox"
                                className="h-4 w-4 rounded border-input"
                                {...form.register('isActive')}
                            />
                            <Label htmlFor="p-active" className="cursor-pointer">
                                {t('form.isActive')}
                            </Label>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="p-desc">{t('form.description')}</Label>
                        <textarea
                            id="p-desc"
                            rows={3}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            placeholder={t('form.descriptionPlaceholder')}
                            {...form.register('description')}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={submitting}
                        >
                            {t('form.cancel')}
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting
                                ? t('form.saving')
                                : isEdit
                                    ? t('form.save')
                                    : t('form.create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}