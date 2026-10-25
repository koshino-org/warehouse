// src/app/[locale]/(dashboard)/inventory/stock-movement-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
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
import { VariantSelect } from '@/components/inventory/variant-select';
import { warehousesApi } from '@/lib/api/warehouses';
import { inventoryApi } from '@/lib/api/inventory';
import {
    STOCK_IN_REASONS,
    STOCK_OUT_REASONS,
    type StockInReason,
    type StockOutReason,
} from '@/lib/constants/inventory';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface StockMovementDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    direction: 'in' | 'out';
}

export function StockMovementDialog({
    open,
    onOpenChange,
    direction,
}: StockMovementDialogProps) {
    const t = useTranslations('stockMovement');
    const tInventory = useTranslations('inventory');
    const tReasons = useTranslations('movements.reasons');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();

    const [variantId, setVariantId] = useState('');
    const [warehouseId, setWarehouseId] = useState('');
    const [locationId, setLocationId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [reason, setReason] = useState<string>('');
    const [note, setNote] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const warehousesQuery = useQuery({
        queryKey: ['warehouses', 'all'],
        queryFn: () => warehousesApi.list({ limit: 100, isActive: true }),
        enabled: open,
    });

    const locationsQuery = useQuery({
        queryKey: ['warehouse', warehouseId, 'locations'],
        queryFn: () => warehousesApi.listLocations(warehouseId),
        enabled: open && !!warehouseId,
    });

    const reasons = direction === 'in' ? STOCK_IN_REASONS : STOCK_OUT_REASONS;

    useEffect(() => {
        if (open) {
            setVariantId('');
            setWarehouseId('');
            setLocationId('');
            setQuantity('');
            setReason(reasons[0] ?? '');
            setNote('');
            setError(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    // اگر انبار تغییر کرد، locationId را پاک کن
    useEffect(() => {
        setLocationId('');
    }, [warehouseId]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        if (!variantId) {
            setError(tInventory('toast.requiredVariant'));
            return;
        }
        if (!warehouseId) {
            setError(tInventory('toast.requiredWarehouse'));
            return;
        }
        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty <= 0) {
            setError(tInventory('toast.validQuantity'));
            return;
        }

        setSubmitting(true);
        try {
            const base = {
                variantId,
                warehouseId,
                ...(locationId ? { locationId } : {}),
                quantity: qty,
                ...(note ? { note } : {}),
            };

            if (direction === 'in') {
                await inventoryApi.stockIn({ ...base, reason: reason as StockInReason });
                toast.success(tInventory('toast.stockInSuccess'));
            } else {
                await inventoryApi.stockOut({ ...base, reason: reason as StockOutReason });
                toast.success(tInventory('toast.stockOutSuccess'));
            }

            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['inventory'] }),
                queryClient.invalidateQueries({ queryKey: ['movements'] }),
            ]);

            onOpenChange(false);
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    const isIn = direction === 'in';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{isIn ? t('inTitle') : t('outTitle')}</DialogTitle>
                    <DialogDescription>
                        {isIn ? t('inDescription') : t('outDescription')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <VariantSelect value={variantId} onChange={setVariantId} />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="sm-wh">{t('warehouse')}</Label>
                            <select
                                id="sm-wh"
                                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                value={warehouseId}
                                onChange={(e) => setWarehouseId(e.target.value)}
                            >
                                <option value="">{t('warehousePlaceholder')}</option>
                                {warehousesQuery.data?.items.map((w) => (
                                    <option key={w.id} value={w.id}>
                                        {w.name} ({w.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sm-loc">{t('location')}</Label>
                            <select
                                id="sm-loc"
                                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                value={locationId}
                                onChange={(e) => setLocationId(e.target.value)}
                                disabled={!warehouseId || locationsQuery.isLoading}
                            >
                                <option value="">{t('locationPlaceholder')}</option>
                                {locationsQuery.data?.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.code} {l.name ? `(${l.name})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sm-qty">{t('quantity')}</Label>
                            <Input
                                id="sm-qty"
                                type="number"
                                min="1"
                                step="1"
                                dir="ltr"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sm-reason">{t('reason')}</Label>
                            <select
                                id="sm-reason"
                                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                            >
                                {reasons.map((r) => (
                                    <option key={r} value={r}>
                                        {tReasons(r)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="sm-note">{t('note')}</Label>
                        <Input
                            id="sm-note"
                            placeholder={t('notePlaceholder')}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>

                    {error && <p className="text-sm text-destructive">{error}</p>}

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
                            {submitting ? t('submitting') : isIn ? t('submitIn') : t('submitOut')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}