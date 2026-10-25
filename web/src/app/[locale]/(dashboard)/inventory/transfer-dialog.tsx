// src/app/[locale]/(dashboard)/inventory/transfer-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ArrowDown } from 'lucide-react';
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
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface TransferDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function TransferDialog({ open, onOpenChange }: TransferDialogProps) {
    const t = useTranslations('transfer');
    const tInventory = useTranslations('inventory');
    const tSM = useTranslations('stockMovement');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();

    const [variantId, setVariantId] = useState('');
    const [fromWarehouseId, setFromWarehouseId] = useState('');
    const [fromLocationId, setFromLocationId] = useState('');
    const [toWarehouseId, setToWarehouseId] = useState('');
    const [toLocationId, setToLocationId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [note, setNote] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const warehousesQuery = useQuery({
        queryKey: ['warehouses', 'all'],
        queryFn: () => warehousesApi.list({ limit: 100, isActive: true }),
        enabled: open,
    });

    const fromLocationsQuery = useQuery({
        queryKey: ['warehouse', fromWarehouseId, 'locations'],
        queryFn: () => warehousesApi.listLocations(fromWarehouseId),
        enabled: open && !!fromWarehouseId,
    });

    const toLocationsQuery = useQuery({
        queryKey: ['warehouse', toWarehouseId, 'locations'],
        queryFn: () => warehousesApi.listLocations(toWarehouseId),
        enabled: open && !!toWarehouseId,
    });

    useEffect(() => {
        if (open) {
            setVariantId('');
            setFromWarehouseId('');
            setFromLocationId('');
            setToWarehouseId('');
            setToLocationId('');
            setQuantity('');
            setNote('');
            setError(null);
        }
    }, [open]);

    useEffect(() => {
        setFromLocationId('');
    }, [fromWarehouseId]);

    useEffect(() => {
        setToLocationId('');
    }, [toWarehouseId]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        if (!variantId) return setError(tInventory('toast.requiredVariant'));
        if (!fromWarehouseId) return setError(tInventory('toast.requiredFromWarehouse'));
        if (!toWarehouseId) return setError(tInventory('toast.requireToWarehouse'));
        if (fromWarehouseId === toWarehouseId && fromLocationId === toLocationId) {
            return setError(tInventory('toast.requiredDiffWarehouse'));
        }
        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty <= 0) {
            return setError(tInventory('toast.validQuantity'));
        }

        setSubmitting(true);
        try {
            await inventoryApi.transfer({
                variantId,
                fromWarehouseId,
                ...(fromLocationId ? { fromLocationId } : {}),
                toWarehouseId,
                ...(toLocationId ? { toLocationId } : {}),
                quantity: qty,
                ...(note ? { note } : {}),
            });
            toast.success(tInventory('toast.transferSuccess'));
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t('title')}</DialogTitle>
                    <DialogDescription>{t('description')}</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <VariantSelect value={variantId} onChange={setVariantId} />

                    <div className="space-y-3 rounded-lg border p-4">
                        <div className="font-medium">{t('fromSection')}</div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>{t('warehouse')}</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={fromWarehouseId}
                                    onChange={(e) => setFromWarehouseId(e.target.value)}
                                >
                                    <option value="">—</option>
                                    {warehousesQuery.data?.items.map((w) => (
                                        <option key={w.id} value={w.id}>
                                            {w.name} ({w.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t('location')}</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={fromLocationId}
                                    onChange={(e) => setFromLocationId(e.target.value)}
                                    disabled={!fromWarehouseId}
                                >
                                    <option value="">{t('noLocation')}</option>
                                    {fromLocationsQuery.data?.map((l) => (
                                        <option key={l.id} value={l.id}>
                                            {l.code} {l.name ? `(${l.name})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <ArrowDown className="h-5 w-5 text-muted-foreground" />
                    </div>

                    <div className="space-y-3 rounded-lg border p-4">
                        <div className="font-medium">{t('toSection')}</div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>{t('warehouse')}</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={toWarehouseId}
                                    onChange={(e) => setToWarehouseId(e.target.value)}
                                >
                                    <option value="">—</option>
                                    {warehousesQuery.data?.items.map((w) => (
                                        <option key={w.id} value={w.id}>
                                            {w.name} ({w.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t('location')}</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={toLocationId}
                                    onChange={(e) => setToLocationId(e.target.value)}
                                    disabled={!toWarehouseId}
                                >
                                    <option value="">{t('noLocation')}</option>
                                    {toLocationsQuery.data?.map((l) => (
                                        <option key={l.id} value={l.id}>
                                            {l.code} {l.name ? `(${l.name})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label>{tSM('quantity')}</Label>
                            <Input
                                type="number"
                                min="1"
                                step="1"
                                dir="ltr"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{tSM('note')}</Label>
                            <Input
                                placeholder={tSM('notePlaceholder')}
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                            />
                        </div>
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
                            {submitting ? t('submitting') : t('submit')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}