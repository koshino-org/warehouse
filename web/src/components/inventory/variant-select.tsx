// src/components/inventory/variant-select.tsx
'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Label } from '@/components/ui/label';
import { productsApi } from '@/lib/api/products';

interface VariantSelectProps {
    value: string;
    onChange: (variantId: string) => void;
    error?: string;
}

export function VariantSelect({ value, onChange, error }: VariantSelectProps) {
    const t = useTranslations('stockMovement');
    const [productId, setProductId] = useState<string>('');

    const productsQuery = useQuery({
        queryKey: ['products', 'picker'],
        queryFn: () => productsApi.list({ limit: 100 }),
        staleTime: 60_000,
    });

    const productQuery = useQuery({
        queryKey: ['product', productId],
        queryFn: () => productsApi.get(productId),
        enabled: !!productId,
    });

    // اگر کاربر محصول را عوض کرد، تنوع را پاک کن
    useEffect(() => {
        if (value && productQuery.data) {
            const stillValid = productQuery.data.variants.some((v) => v.id === value);
            if (!stillValid) onChange('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [productId]);

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
                <Label htmlFor="vs-product">{t('product')}</Label>
                <select
                    id="vs-product"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                >
                    <option value="">{t('productPlaceholder')}</option>
                    {productsQuery.data?.items.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                <Label htmlFor="vs-variant">{t('variant')}</Label>
                <select
                    id="vs-variant"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={!productId || productQuery.isLoading}
                >
                    <option value="">{t('variantPlaceholder')}</option>
                    {productQuery.data?.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                            {v.sku} {v.name ? `(${v.name})` : ''}
                        </option>
                    ))}
                </select>
                {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
        </div>
    );
}