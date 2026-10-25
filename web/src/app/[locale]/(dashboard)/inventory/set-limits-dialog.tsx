// src/app/[locale]/(dashboard)/inventory/set-limits-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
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
import { inventoryApi } from '@/lib/api/inventory';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import type { InventoryRow } from '@/types/inventory';

interface SetLimitsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    row: InventoryRow | null;
}

export function SetLimitsDialog({ open, onOpenChange, row }: SetLimitsDialogProps) {
    const t = useTranslations('setLimits');
    const tInv = useTranslations('inventory');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();

    const [minStock, setMinStock] = useState('');
    const [maxStock, setMaxStock] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open && row) {
            setMinStock(String(row.minStock));
            setMaxStock(row.maxStock != null ? String(row.maxStock) : '');
        }
    }, [open, row]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!row) return;

        const min = Number(minStock);
        if (!Number.isInteger(min) || min < 0) {
            toast.error(t('toast.minStock'));
            return;
        }
        let max: number | null = null;
        if (maxStock.trim() !== '') {
            const parsed = Number(maxStock);
            if (!Number.isInteger(parsed) || parsed < min) {
                toast.error(t('toast.maxStock'));
                return;
            }
            max = parsed;
        }

        setSubmitting(true);
        try {
            await inventoryApi.setLimits(row.id, { minStock: min, maxStock: max });
            toast.success(tInv('toast.limitsUpdated'));
            await queryClient.invalidateQueries({ queryKey: ['inventory'] });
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

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="sl-min">{t('minStock')}</Label>
                        <Input
                            id="sl-min"
                            type="number"
                            min="0"
                            step="1"
                            dir="ltr"
                            value={minStock}
                            onChange={(e) => setMinStock(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="sl-max">{t('maxStock')}</Label>
                        <Input
                            id="sl-max"
                            type="number"
                            min="0"
                            step="1"
                            dir="ltr"
                            value={maxStock}
                            onChange={(e) => setMaxStock(e.target.value)}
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
                            {submitting ? t('saving') : t('save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}