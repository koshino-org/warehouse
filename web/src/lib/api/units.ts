// src/lib/api/units.ts
import { api } from './client';

export interface Unit {
    id: string;
    name: string;
    symbol: string;
}

export const unitsApi = {
    list: () => api.get<Unit[]>('/units').then((r) => r.data),
    create: (payload: { name: string; symbol: string }) =>
        api.post<{ id: string }>('/units', payload).then((r) => r.data),
    update: (id: string, payload: { name?: string; symbol?: string }) =>
        api.patch(`/units/${id}`, payload).then((r) => r.data),
    remove: (id: string) => api.delete(`/units/${id}`).then((r) => r.data),
};