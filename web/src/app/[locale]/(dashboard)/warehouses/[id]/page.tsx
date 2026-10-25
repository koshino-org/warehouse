// src/app/[locale]/(dashboard)/warehouses/[id]/page.tsx
'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { LocationFormDialog } from './location-form-dialog';
import { warehousesApi } from '@/lib/api/warehouses';
import { Link } from '@/i18n/navigation';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface LocationRow {
    id: string;
    code: string;
    name: string | null;
    isActive: boolean;
}

export default function WarehouseDetailPage() {
    const t = useTranslations('warehouses');
    const translate = useErrorTranslator();
    const params = useParams<{ id: string }>();
    const warehouseId = params.id;
    const queryClient = useQueryClient();

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<LocationRow | null>(null);

    const query = useQuery({
        queryKey: ['warehouse', warehouseId],
        queryFn: () => warehousesApi.get(warehouseId),
    });

    const removeLocation = useMutation({
        mutationFn: (locationId: string) =>
            warehousesApi.removeLocation(locationId),
        onSuccess: () => {
            toast.success(t('toastLocation.deleted'));
            queryClient.invalidateQueries({ queryKey: ['warehouse', warehouseId] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    if (query.isLoading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }

    if (query.isError || !query.data) {
        return (
            <div className="py-16 text-center">
                <p className="text-destructive">{t('notFound')}</p>
                <Link href="/warehouses" className="text-primary hover:underline mt-2 inline-block">
                    {t('detail.backToList')}
                </Link>
            </div>
        );
    }

    const warehouse = query.data;

    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/warehouses"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
                >
                    <ArrowLeft className="h-4 w-4" />
                    {t('detail.backToList')}
                </Link>
                <PageHeader title={warehouse.name} description={`${t('columns.code')}: ${warehouse.code}`} />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">{t('columns.address')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>{warehouse.address ?? '—'}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">{t('columns.status')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Badge variant={warehouse.isActive ? 'default' : 'secondary'}>
                            {warehouse.isActive ? t('status.active') : t('status.inactive')}
                        </Badge>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">
                            {t('detail.locationsTitle')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{warehouse.locations.length}</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                        <CardTitle>{t('detail.locationsTitle')}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {t('detail.locationsDescription')}
                        </p>
                    </div>
                    <Button
                        size="sm"
                        onClick={() => {
                            setEditing(null);
                            setDialogOpen(true);
                        }}
                    >
                        <Plus className="h-4 w-4 me-2" />
                        {t('detail.addLocation')}
                    </Button>
                </CardHeader>
                <CardContent>
                    {warehouse.locations.length === 0 ? (
                        <EmptyState
                            icon={MapPin}
                            title={t('detail.noLocations')}
                            description={t('detail.noLocationsDescription')}
                            action={
                                <Button
                                    onClick={() => {
                                        setEditing(null);
                                        setDialogOpen(true);
                                    }}
                                >
                                    <Plus className="h-4 w-4 me-2" />
                                    {t('detail.addLocation')}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="rounded-lg border overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('detail.locationCode')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('detail.locationName')}
                                        </th>
                                        <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                            {t('detail.locationStatus')}
                                        </th>
                                        <th className="h-10 px-4 w-[100px]"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {warehouse.locations.map((loc) => (
                                        <tr key={loc.id} className="border-t hover:bg-muted/30">
                                            <td className="px-4 py-3 font-mono">{loc.code}</td>
                                            <td className="px-4 py-3">{loc.name ?? '—'}</td>
                                            <td className="px-4 py-3">
                                                <Badge variant={loc.isActive ? 'default' : 'secondary'}>
                                                    {loc.isActive ? t('status.active') : t('status.inactive')}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1 justify-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => {
                                                            setEditing(loc);
                                                            setDialogOpen(true);
                                                        }}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <ConfirmDialog
                                                        trigger={
                                                            <Button variant="ghost" size="icon" className="text-destructive">
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        }
                                                        title={t('confirmDeleteLocation.title')}
                                                        description={t('confirmDeleteLocation.description', { code: loc.code })}
                                                        confirmText={t('confirmDeleteLocation.confirm')}
                                                        destructive
                                                        onConfirm={async () => {
                                                            await removeLocation.mutateAsync(loc.id);
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <LocationFormDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                warehouseId={warehouseId}
                location={editing}
            />
        </div>
    );
}