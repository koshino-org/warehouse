// src/app/[locale]/(dashboard)/products/[id]/variant-form-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Plus, X } from 'lucide-react';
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
import { productsApi, type ProductVariant } from '@/lib/api/products';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface VariantFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    productId: string;
    variant?: ProductVariant | null;
}

export function VariantFormDialog({
    open,
    onOpenChange,
    productId,
    variant,
}: VariantFormDialogProps) {
    const t = useTranslations('variantForm');
    const tDetail = useTranslations('productDetail');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const isEdit = !!variant;

    const schema = z.object({
        sku: z
            .string()
            .min(1)
            .max(80)
            .regex(/^[A-Za-z0-9._-]+$/),
        barcode: z.string().max(80).optional().or(z.literal('')),
        name: z.string().max(120).optional().or(z.literal('')),
        costPrice: z.string().optional().or(z.literal('')),
        salePrice: z.string().optional().or(z.literal('')),
        isActive: z.boolean(),
    });
    type FormValues = z.infer<typeof schema>;

    const [attrs, setAttrs] = useState<{ key: string; value: string }[]>([]);

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            sku: '',
            barcode: '',
            name: '',
            costPrice: '',
            salePrice: '',
            isActive: true,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                sku: variant?.sku ?? '',
                barcode: variant?.barcode ?? '',
                name: variant?.name ?? '',
                costPrice: variant?.costPrice?.toString() ?? '',
                salePrice: variant?.salePrice?.toString() ?? '',
                isActive: variant?.isActive ?? true,
            });
            // attributes → array
            const attrsObj = variant?.attributes ?? {};
            setAttrs(
                Object.entries(attrsObj).map(([key, value]) => ({
                    key,
                    value: String(value),
                })),
            );
        }
    }, [open, variant, form]);

    function addAttr() {
        setAttrs((prev) => [...prev, { key: '', value: '' }]);
    }

    function removeAttr(idx: number) {
        setAttrs((prev) => prev.filter((_, i) => i !== idx));
    }

    function updateAttr(idx: number, field: 'key' | 'value', value: string) {
        setAttrs((prev) =>
            prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)),
        );
    }

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            const attributes: Record<string, unknown> = {};
            for (const a of attrs) {
                if (a.key.trim()) attributes[a.key.trim()] = a.value;
            }

            if (isEdit && variant) {
                await productsApi.updateVariant(variant.id, {
                    barcode: values.barcode || null,
                    name: values.name || null,
                    ...(Object.keys(attributes).length > 0 && { attributes }),
                    costPrice: values.costPrice ? Number(values.costPrice) : null,
                    salePrice: values.salePrice ? Number(values.salePrice) : null,
                    isActive: values.isActive,
                });
                toast.success(tDetail('toast.variantUpdated'));
            } else {
                await productsApi.createVariant(productId, {
                    sku: values.sku.toUpperCase(),
                    ...(values.barcode && { barcode: values.barcode }),
                    ...(values.name && { name: values.name }),
                    ...(Object.keys(attributes).length > 0 && { attributes }),
                    ...(values.costPrice && { costPrice: Number(values.costPrice) }),
                    ...(values.salePrice && { salePrice: Number(values.salePrice) }),
                    isActive: values.isActive,
                });
            }
            await queryClient.invalidateQueries({ queryKey: ['product', productId] });
            onOpenChange(false);
            toast.success(tDetail('toast.variantCreated'));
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
                    <DialogTitle>{isEdit ? t('editTitle') : t('createTitle')}</DialogTitle>
                    <DialogDescription>
                        {isEdit ? t('editDescription') : t('createDescription')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="v-sku">{t('sku')}</Label>
                            <Input
                                id="v-sku"
                                dir="ltr"
                                placeholder={t('skuPlaceholder')}
                                disabled={isEdit}
                                {...form.register('sku')}
                            />
                            {!isEdit && (
                                <p className="text-xs text-muted-foreground">{t('skuHint')}</p>
                            )}
                            {form.formState.errors.sku && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.sku.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="v-barcode">{t('barcode')}</Label>
                            <Input
                                id="v-barcode"
                                dir="ltr"
                                placeholder={t('barcodePlaceholder')}
                                {...form.register('barcode')}
                            />
                        </div>

                        <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor="v-name">{t('name')}</Label>
                            <Input
                                id="v-name"
                                placeholder={t('namePlaceholder')}
                                {...form.register('name')}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="v-cost">{t('costPrice')}</Label>
                            <Input
                                id="v-cost"
                                type="number"
                                step="0.01"
                                dir="ltr"
                                {...form.register('costPrice')}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="v-sale">{t('salePrice')}</Label>
                            <Input
                                id="v-sale"
                                type="number"
                                step="0.01"
                                dir="ltr"
                                {...form.register('salePrice')}
                            />
                        </div>

                        <div className="space-y-2 flex items-center gap-2 sm:col-span-2">
                            <input
                                id="v-active"
                                type="checkbox"
                                className="h-4 w-4 rounded border-input"
                                {...form.register('isActive')}
                            />
                            <Label htmlFor="v-active" className="cursor-pointer">
                                {t('isActive')}
                            </Label>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>{t('attributes')}</Label>
                        <p className="text-xs text-muted-foreground">{t('attributesHint')}</p>
                        <div className="space-y-2">
                            {attrs.map((a, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <Input
                                        placeholder={t('attributeKey')}
                                        value={a.key}
                                        onChange={(e) => updateAttr(idx, 'key', e.target.value)}
                                    />
                                    <Input
                                        placeholder={t('attributeValue')}
                                        value={a.value}
                                        onChange={(e) => updateAttr(idx, 'value', e.target.value)}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeAttr(idx)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addAttr}
                            >
                                <Plus className="h-4 w-4 me-1" />
                                {t('addAttribute')}
                            </Button>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={submitting}
                        >
                            {t('cancel')}
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? t('saving') : isEdit ? t('save') : t('create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}