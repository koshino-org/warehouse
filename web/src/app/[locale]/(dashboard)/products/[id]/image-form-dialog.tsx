// src/app/[locale]/(dashboard)/products/[id]/image-form-dialog.tsx
'use client';

import { useState } from 'react';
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
import { productsApi } from '@/lib/api/products';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface ImageFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    productId: string;
    nextPosition: number;
}

export function ImageFormDialog({
    open,
    onOpenChange,
    productId,
    nextPosition,
}: ImageFormDialogProps) {
    const t = useTranslations('imageForm');
    const tDetail = useTranslations('productDetail');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);

    const schema = z.object({
        url: z.string().url('URL معتبر وارد کنید').max(1000),
        alt: z.string().max(200).optional().or(z.literal('')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { url: '', alt: '' },
    });

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            await productsApi.addImage(productId, {
                url: values.url,
                ...(values.alt && { alt: values.alt }),
                position: nextPosition,
            });
            toast.success(tDetail('toast.imageAdded'));
            await queryClient.invalidateQueries({ queryKey: ['product', productId] });
            form.reset({ url: '', alt: '' });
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
                    <DialogTitle>{t('title')}</DialogTitle>
                    <DialogDescription>{t('description')}</DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="img-url">{t('url')}</Label>
                        <Input
                            id="img-url"
                            dir="ltr"
                            placeholder={t('urlPlaceholder')}
                            {...form.register('url')}
                        />
                        {form.formState.errors.url && (
                            <p className="text-sm text-destructive">
                                {form.formState.errors.url.message}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="img-alt">{t('alt')}</Label>
                        <Input
                            id="img-alt"
                            placeholder={t('altPlaceholder')}
                            {...form.register('alt')}
                        />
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
                            {submitting ? t('adding') : t('add')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}