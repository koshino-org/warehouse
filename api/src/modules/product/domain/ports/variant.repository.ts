// src/modules/product/domain/ports/variant.repository.ts
import type { ProductVariant } from '../../../../generated/prisma/client.js';

export interface CreateVariantInput {
    productId: string;
    sku: string;
    barcode?: string;
    name?: string;
    attributes?: Record<string, unknown>;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}

export interface UpdateVariantInput {
    barcode?: string | null;
    name?: string | null;
    attributes?: Record<string, unknown> | null;
    costPrice?: number | null;
    salePrice?: number | null;
    isActive?: boolean;
}

export interface VariantRepositoryPort {
    findById(id: string): Promise<ProductVariant | null>;
    findBySku(sku: string): Promise<ProductVariant | null>;
    delete(id: string): Promise<void>;
    countMovements(variantId: string): Promise<number>;
    findByBarcode(barcode: string): Promise<ProductVariant | null>;
    listByProduct(productId: string): Promise<ProductVariant[]>;
    create(input: CreateVariantInput): Promise<ProductVariant>;
    update(id: string, input: UpdateVariantInput): Promise<ProductVariant>;
    countActiveInventory(variantId: string): Promise<number>;
}

export const VARIANT_REPOSITORY = Symbol('VARIANT_REPOSITORY');