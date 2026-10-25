// src/app/[locale]/(dashboard)/categories/category-form-dialog.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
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
import { categoriesApi, flattenTree } from '@/lib/api/categories';
import { extractError } from '@/lib/errors';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

export interface CategoryEditTarget {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
}

interface CategoryFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    category?: CategoryEditTarget | null;
}

export function CategoryFormDialog({
    open,
    onOpenChange,
    category,
}: CategoryFormDialogProps) {
    const t = useTranslations('categories');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const isEdit = !!category;

    const schema = z.object({
        name: z.string().min(2, t('validation.nameMin')).max(120),
        slug: z
            .string()
            .min(2, t('validation.slugRequired'))
            .max(80)
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, t('validation.slugFormat')),
        parentId: z.string().optional().or(z.literal('')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { name: '', slug: '', parentId: '' },
    });

    // برای پرکردن dropdown والد
    const treeQuery = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesApi.list(),
        enabled: open,
    });

    const flatOptions = useMemo(() => {
        if (!treeQuery.data) return [];
        const flat = flattenTree(treeQuery.data);
        // حذف خود دسته‌ی در حال ویرایش و زیرمجموعه‌هایش
        if (!category) return flat;
        const excluded = new Set<string>([category.id]);
        // پیدا کردن زیردرخت
        const collectDescendants = (nodes: CategoryFlatWithChildren[], id: string) => {
            for (const n of nodes) {
                if (n.parentId === id) {
                    excluded.add(n.id);
                    collectDescendants(nodes as CategoryFlatWithChildren[], n.id);
                }
            }
        };
        collectDescendants(
            treeQuery.data as unknown as CategoryFlatWithChildren[],
            category.id,
        );
        return flat.filter((f) => !excluded.has(f.id));
    }, [treeQuery.data, category]);

    useEffect(() => {
        if (open) {
            form.reset({
                name: category?.name ?? '',
                slug: category?.slug ?? '',
                parentId: category?.parentId ?? '',
            });
        }
    }, [open, category, form]);

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            if (isEdit && category) {
                await categoriesApi.update(category.id, {
                    name: values.name,
                    slug: values.slug,
                    parentId: values.parentId || null,
                });
                toast.success(t('toast.updated'));
            } else {
                await categoriesApi.create({
                    name: values.name,
                    slug: values.slug,
                    ...(values.parentId && { parentId: values.parentId }),
                });
                toast.success(t('toast.created'));
            }
            await queryClient.invalidateQueries({ queryKey: ['categories'] });
            onOpenChange(false);
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{isEdit ? t('form.editTitle') : t('form.createTitle')}</DialogTitle>
                    <DialogDescription>
                        {isEdit ? t('form.editDescription') : t('form.createDescription')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="cat-name">{t('form.name')}</Label>
                        <Input
                            id="cat-name"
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
                        <Label htmlFor="cat-slug">{t('form.slug')}</Label>
                        <Input
                            id="cat-slug"
                            dir="ltr"
                            placeholder={t('form.slugPlaceholder')}
                            {...form.register('slug')}
                        />
                        <p className="text-xs text-muted-foreground">{t('form.slugHint')}</p>
                        {form.formState.errors.slug && (
                            <p className="text-sm text-destructive">
                                {form.formState.errors.slug.message}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cat-parent">{t('form.parent')}</Label>
                        <select
                            id="cat-parent"
                            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            {...form.register('parentId')}
                        >
                            <option value="">{t('form.parentPlaceholder')}</option>
                            {flatOptions.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                    {'—'.repeat(opt.depth)} {opt.name}
                                </option>
                            ))}
                        </select>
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
                            {submitting ? t('form.saving') : isEdit ? t('form.save') : t('form.create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface CategoryFlatWithChildren {
    id: string;
    parentId: string | null;
}