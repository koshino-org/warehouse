// src/app/[locale]/(dashboard)/warehouses/warehouse-form-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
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
import { warehousesApi } from '@/lib/api/warehouses';
import type { Warehouse } from '@/types/warehouse';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface WarehouseFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    warehouse?: Warehouse | null;
}

export function WarehouseFormDialog({
    open,
    onOpenChange,
    warehouse,
}: WarehouseFormDialogProps) {
    const t = useTranslations('warehouses');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const isEdit = !!warehouse;

    const schema = z.object({
        code: z
            .string()
            .min(1, t('validation.codeRequired'))
            .max(50)
            .regex(/^[A-Za-z0-9_-]+$/, t('validation.codeFormat')),
        name: z.string().min(2, t('validation.nameMin')).max(120),
        address: z.string().max(500).optional().or(z.literal('')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { code: '', name: '', address: '' },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                code: warehouse?.code ?? '',
                name: warehouse?.name ?? '',
                address: warehouse?.address ?? '',
            });
        }
    }, [open, warehouse, form]);

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            if (isEdit && warehouse) {
                await warehousesApi.update(warehouse.id, {
                    name: values.name,
                    address: values.address || null,
                });
                toast.success(t('toast.updated'));
            } else {
                await warehousesApi.create({
                    code: values.code.toUpperCase(),
                    name: values.name,
                    ...(values.address && { address: values.address }),
                });
                toast.success(t('toast.created'));
            }
            await queryClient.invalidateQueries({ queryKey: ['warehouses'] });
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
                        <Label htmlFor="code">{t('form.code')}</Label>
                        <Input
                            id="code"
                            dir="ltr"
                            placeholder={t('form.codePlaceholder')}
                            disabled={isEdit}
                            {...form.register('code')}
                        />
                        {form.formState.errors.code && (
                            <p className="text-sm text-destructive">
                                {form.formState.errors.code.message}
                            </p>
                        )}
                        {!isEdit && (
                            <p className="text-xs text-muted-foreground">{t('form.codeHint')}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="name">{t('form.name')}</Label>
                        <Input
                            id="name"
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
                        <Label htmlFor="address">{t('form.address')}</Label>
                        <Input
                            id="address"
                            placeholder={t('form.addressPlaceholder')}
                            {...form.register('address')}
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
                            {submitting ? t('form.saving') : isEdit ? t('form.save') : t('form.create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}