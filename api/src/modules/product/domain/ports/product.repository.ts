// src/modules/product/domain/ports/product.repository.ts
import { Prisma } from '../../../../generated/prisma/client.js';
import type { Product, ProductImage } from '../../../../generated/prisma/client.js';

export type ProductWithRelations = Prisma.ProductGetPayload<{
    include: {
        category: { select: { id: true; name: true; slug: true } };
        unit: { select: { id: true; name: true; symbol: true } };
        images: true;
        variants: true;
    };
}>;

export type ProductListItem = Prisma.ProductGetPayload<{
    include: {
        category: { select: { id: true; name: true } };
        unit: { select: { id: true; symbol: true } };
        images: { take: 1; orderBy: { position: 'asc' } };
        _count: { select: { variants: true } };
    };
}>;

export interface ProductImageInput {
    url: string;
    alt?: string;
    position?: number;
}

export interface ProductVariantInput {
    sku: string;
    barcode?: string;
    name?: string;
    attributes?: Record<string, unknown>;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}

export interface CreateProductInput {
    name: string;
    slug: string;
    description?: string;
    brand?: string;
    categoryId?: string;
    unitId?: string;
    isActive?: boolean;
    images?: ProductImageInput[];
    variants?: ProductVariantInput[];
}

export interface UpdateProductInput {
    name?: string;
    slug?: string;
    description?: string | null;
    brand?: string | null;
    categoryId?: string | null;
    unitId?: string | null;
    isActive?: boolean;
}

export interface ListProductsFilter {
    search?: string;
    categoryId?: string;
    unitId?: string;
    isActive?: boolean;
    skip: number;
    take: number;
}

export interface ProductRepositoryPort {
    findById(id: string): Promise<ProductWithRelations | null>;
    findBasicById(id: string): Promise<Product | null>;
    findBySlug(slug: string): Promise<Product | null>;
    delete(id: string): Promise<void>;
    countMovementsForProduct(productId: string): Promise<number>;
    countInventoryForProduct(productId: string): Promise<number>;
    /** Returns all SKUs that already exist for any of the given variants' SKUs. */
    findExistingSkus(skus: string[]): Promise<string[]>;
    create(input: CreateProductInput): Promise<Product>;
    update(id: string, input: UpdateProductInput): Promise<Product>;
    list(filter: ListProductsFilter): Promise<{ items: ProductListItem[]; total: number }>;
    replaceImages(productId: string, images: ProductImageInput[]): Promise<void>;
    addImage(productId: string, image: ProductImageInput): Promise<ProductImage>;
    removeImage(productId: string, imageId: string): Promise<void>;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');