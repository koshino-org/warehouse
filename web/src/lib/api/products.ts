// src/lib/api/products.ts
import { api } from './client';

export interface ProductImage {
    id: string;
    url: string;
    alt: string | null;
    position: number;
}

export interface ProductVariant {
    id: string;
    productId: string;
    sku: string;
    barcode: string | null;
    name: string | null;
    attributes: Record<string, unknown> | null;
    costPrice: string | null;
    salePrice: string | null;
    isActive: boolean;
    createdAt: string;
}

export interface ProductListItem {
    id: string;
    name: string;
    slug: string;
    brand: string | null;
    isActive: boolean;
    createdAt: string;
    category: { id: string; name: string } | null;
    unit: { id: string; symbol: string } | null;
    images: ProductImage[];
    _count: { variants: number };
}

export interface ProductDetail {
    id: string;
    tenantId: string;
    name: string;
    slug: string;
    description: string | null;
    brand: string | null;
    isActive: boolean;
    createdAt: string;
    category: { id: string; name: string; slug: string } | null;
    unit: { id: string; name: string; symbol: string } | null;
    images: ProductImage[];
    variants: ProductVariant[];
}

export interface Paginated<T> {
    items: T[];
    meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface ListProductsParams {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    isActive?: boolean;
}

export interface CreateProductPayload {
    name: string;
    slug: string;
    description?: string;
    brand?: string;
    categoryId?: string;
    unitId?: string;
    isActive?: boolean;
}

export interface UpdateProductPayload {
    name?: string;
    slug?: string;
    description?: string | null;
    brand?: string | null;
    categoryId?: string | null;
    unitId?: string | null;
    isActive?: boolean;
}

export interface CreateVariantPayload {
    sku: string;
    barcode?: string;
    name?: string;
    attributes?: Record<string, unknown>;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}

export interface UpdateVariantPayload {
    barcode?: string | null;
    name?: string | null;
    attributes?: Record<string, unknown> | null;
    costPrice?: number | null;
    salePrice?: number | null;
    isActive?: boolean;
}

export const productsApi = {
    list: (params: ListProductsParams = {}) =>
        api
            .get<ProductListItem[]>('/products', { params })
            .then((r) => ({
                items: r.data,
                meta: (r as unknown as { meta: Paginated<ProductListItem>['meta'] }).meta,
            })),

    get: (id: string) =>
        api.get<ProductDetail>(`/products/${id}`).then((r) => r.data),

    create: (payload: CreateProductPayload) =>
        api.post<{ id: string }>('/products', payload).then((r) => r.data),

    update: (id: string, payload: UpdateProductPayload) =>
        api.patch(`/products/${id}`, payload).then((r) => r.data),

    remove: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),

    // Variants
    createVariant: (productId: string, payload: CreateVariantPayload) =>
        api
            .post<{ id: string }>(`/products/${productId}/variants`, payload)
            .then((r) => r.data),

    updateVariant: (variantId: string, payload: UpdateVariantPayload) =>
        api.patch(`/products/variants/${variantId}`, payload).then((r) => r.data),

    removeVariant: (variantId: string) =>
        api.delete(`/products/variants/${variantId}`).then((r) => r.data),

    // Images
    addImage: (
        productId: string,
        payload: { url: string; alt?: string; position?: number },
    ) =>
        api
            .post<{ id: string }>(`/products/${productId}/images`, payload)
            .then((r) => r.data),

    removeImage: (productId: string, imageId: string) =>
        api.delete(`/products/${productId}/images/${imageId}`).then((r) => r.data),
};