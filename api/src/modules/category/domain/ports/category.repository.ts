// src/modules/category/domain/ports/category.repository.ts
import type { Category } from '../../../../generated/prisma/client.js';

export interface CreateCategoryInput {
    name: string;
    slug: string;
    parentId?: string;
}

export interface UpdateCategoryInput {
    name?: string;
    slug?: string;
    parentId?: string | null;
}

export interface RestoreCategoryInput {
    name?: string;
    parentId?: string | null;
}

export interface CategoryRepositoryPort {
    findById(id: string): Promise<Category | null>;
    findBySlug(slug: string): Promise<Category | null>;
    create(input: CreateCategoryInput): Promise<Category>;
    update(id: string, input: UpdateCategoryInput): Promise<Category>;
    delete(id: string): Promise<void>;
    list(): Promise<Category[]>;
    countChildren(id: string): Promise<number>;
    countProducts(id: string): Promise<number>;
    /** Returns ancestors of `id` (from direct parent up to root). */
    findAncestors(id: string): Promise<Category[]>;
}

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');