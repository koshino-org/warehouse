// src/app/[locale]/(dashboard)/units/unit-form-dialog.tsx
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
import { unitsApi } from '@/lib/api/units';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import type { Unit } from '@/lib/api/units';

interface UnitFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    unit?: Unit | null;
}

export function UnitFormDialog({ open, onOpenChange, unit }: UnitFormDialogProps) {
    const t = useTranslations('units');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const isEdit = !!unit;

    const schema = z.object({
        name: z.string().min(2, t('validation.nameMin')).max(50),
        symbol: z
            .string()
            .min(1, t('validation.symbolRequired'))
            .max(20)
            .regex(/^[A-Za-z0-9._-]+$/, t('validation.symbolFormat')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { name: '', symbol: '' },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                name: unit?.name ?? '',
                symbol: unit?.symbol ?? '',
            });
        }
    }, [open, unit, form]);

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            if (isEdit && unit) {
                await unitsApi.update(unit.id, values);
                toast.success(t('toast.updated'));
            } else {
                await unitsApi.create(values);
                toast.success(t('toast.created'));
            }
            await queryClient.invalidateQueries({ queryKey: ['units'] });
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
                        <Label htmlFor="unit-name">{t('form.name')}</Label>
                        <Input
                            id="unit-name"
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
                        <Label htmlFor="unit-symbol">{t('form.symbol')}</Label>
                        <Input
                            id="unit-symbol"
                            dir="ltr"
                            placeholder={t('form.symbolPlaceholder')}
                            {...form.register('symbol')}
                        />
                        <p className="text-xs text-muted-foreground">{t('form.symbolHint')}</p>
                        {form.formState.errors.symbol && (
                            <p className="text-sm text-destructive">
                                {form.formState.errors.symbol.message}
                            </p>
                        )}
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