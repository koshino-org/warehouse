// src/app/[locale]/(dashboard)/warehouses/[id]/location-form-dialog.tsx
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
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface LocationRow {
    id: string;
    code: string;
    name: string | null;
    isActive: boolean;
}

interface LocationFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    warehouseId: string;
    location?: LocationRow | null;
}

export function LocationFormDialog({
    open,
    onOpenChange,
    warehouseId,
    location,
}: LocationFormDialogProps) {
    const t = useTranslations('warehouses');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const isEdit = !!location;

    const schema = z.object({
        code: z
            .string()
            .min(1)
            .max(50)
            .regex(/^[A-Za-z0-9_-]+$/),
        name: z.string().max(120).optional().or(z.literal('')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { code: '', name: '' },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                code: location?.code ?? '',
                name: location?.name ?? '',
            });
        }
    }, [open, location, form]);

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            if (isEdit && location) {
                await warehousesApi.updateLocation(warehouseId, location.id, {
                    name: values.name || null,
                });
                toast.success(t('toastLocation.updated'));
            } else {
                const result = await warehousesApi.createLocation(warehouseId, {
                    code: values.code.toUpperCase(),
                    ...(values.name && { name: values.name }),
                });
                toast.success(t('toastLocation.created'));
            }
            await queryClient.invalidateQueries({ queryKey: ['warehouse', warehouseId] });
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
                    <DialogTitle>{isEdit ? t('locationForm.editTitle') : t('locationForm.createTitle')}</DialogTitle>
                    <DialogDescription>&nbsp;</DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="loc-code">{t('locationForm.code')}</Label>
                        <Input
                            id="loc-code"
                            dir="ltr"
                            placeholder={t('locationForm.codePlaceholder')}
                            disabled={isEdit}
                            {...form.register('code')}
                        />
                        {form.formState.errors.code && (
                            <p className="text-sm text-destructive">
                                {form.formState.errors.code.message}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="loc-name">{t('locationForm.name')}</Label>
                        <Input
                            id="loc-name"
                            placeholder={t('locationForm.namePlaceholder')}
                            {...form.register('name')}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={submitting}
                        >
                            {t('locationForm.cancel')}
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? t('locationForm.saving') : isEdit ? t('locationForm.save') : t('locationForm.create')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}