// src/lib/api/warehouses.ts
import { api } from './client';
import type { Warehouse, WarehouseDetail, Paginated } from '@/types/warehouse';

export interface ListWarehousesParams {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
}

export interface CreateWarehousePayload {
    code: string;
    name: string;
    address?: string;
}

export interface UpdateWarehousePayload {
    name?: string;
    address?: string | null;
    isActive?: boolean;
}

export const warehousesApi = {
    list: (params: ListWarehousesParams = {}) =>
        api
            .get<Warehouse[]>('/warehouses', { params })
            .then((r) => ({ items: r.data, meta: (r as unknown as { meta: Paginated<Warehouse>['meta'] }).meta })),

    get: (id: string) =>
        api.get<WarehouseDetail>(`/warehouses/${id}`).then((r) => r.data),

    create: (payload: CreateWarehousePayload) =>
        api.post<{ id: string }>('/warehouses', payload).then((r) => r.data),

    update: (id: string, payload: UpdateWarehousePayload) =>
        api.patch(`/warehouses/${id}`, payload).then((r) => r.data),

    remove: (id: string) =>
        api.delete(`/warehouses/${id}`).then((r) => r.data),

    // Locations
    createLocation: (warehouseId: string, payload: { code: string; name?: string }) =>
        api
            .post<{ id: string }>(`/warehouses/${warehouseId}/locations`, payload)
            .then((r) => r.data),

    listLocations: (warehouseId: string) =>
        api
            .get<Array<{ id: string; code: string; name: string | null; isActive: boolean }>>(
                `/warehouses/${warehouseId}/locations`,
            )
            .then((r) => r.data),

    removeLocation: (locationId: string) =>
        api
            .delete(`/warehouses/locations/${locationId}`)
            .then((r) => r.data),

    updateLocation: (
        warehouseId: string,
        locationId: string,
        payload: { name?: string | null; isActive?: boolean },
    ) =>
        api
            .patch(`/warehouses/locations/${locationId}`, payload)
            .then((r) => r.data),
};