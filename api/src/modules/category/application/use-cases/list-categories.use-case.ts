// src/modules/category/application/use-cases/list-categories.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    CATEGORY_REPOSITORY,
    type CategoryRepositoryPort,
} from '../../domain/ports/category.repository.js';

export interface CategoryTreeNode {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
    children: CategoryTreeNode[];
}

@Injectable()
export class ListCategoriesUseCase {
    constructor(
        @Inject(CATEGORY_REPOSITORY) private readonly categories: CategoryRepositoryPort,
    ) { }

    /** Returns categories as a tree (roots with nested children). */
    async execute(): Promise<Result<CategoryTreeNode[]>> {
        const flat = await this.categories.list();

        const nodes = new Map<string, CategoryTreeNode>();
        for (const c of flat) {
            nodes.set(c.id, {
                id: c.id,
                name: c.name,
                slug: c.slug,
                parentId: c.parentId,
                children: [],
            });
        }

        const roots: CategoryTreeNode[] = [];
        for (const node of nodes.values()) {
            if (node.parentId && nodes.has(node.parentId)) {
                nodes.get(node.parentId)!.children.push(node);
            } else {
                roots.push(node);
            }
        }

        return Ok(roots);
    }
}