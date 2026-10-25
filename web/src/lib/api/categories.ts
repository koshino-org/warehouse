// src/lib/api/categories.ts
import { api } from './client';

export interface CategoryNode {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
    children: CategoryNode[];
}

export interface CategoryFlat {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
}

export const categoriesApi = {
    list: () => api.get<CategoryNode[]>('/categories').then((r) => r.data),
    create: (payload: { name: string; slug: string; parentId?: string }) =>
        api.post<{ id: string }>('/categories', payload).then((r) => r.data),
    update: (
        id: string,
        payload: { name?: string; slug?: string; parentId?: string | null },
    ) => api.patch(`/categories/${id}`, payload).then((r) => r.data),
    remove: (id: string) => api.delete(`/categories/${id}`).then((r) => r.data),
};

/** درخت را به لیست تخت با عمق تبدیل می‌کند (برای نمایش در جدول) */
export function flattenTree(
    nodes: CategoryNode[],
    depth = 0,
): Array<CategoryFlat & { depth: number }> {
    const result: Array<CategoryFlat & { depth: number }> = [];
    for (const node of nodes) {
        result.push({
            id: node.id,
            name: node.name,
            slug: node.slug,
            parentId: node.parentId,
            depth,
        });
        if (node.children.length > 0) {
            result.push(...flattenTree(node.children, depth + 1));
        }
    }
    return result;
}