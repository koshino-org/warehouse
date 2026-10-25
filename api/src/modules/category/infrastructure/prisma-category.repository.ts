// src/modules/category/infrastructure/prisma-category.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import { Prisma, type Category } from '../../../generated/prisma/client.js';
import type {
    CategoryRepositoryPort,
    CreateCategoryInput,
    UpdateCategoryInput,
} from '../domain/ports/category.repository.js';

@Injectable()
export class PrismaCategoryRepository implements CategoryRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<Category | null> {
        return this.prisma.category.findFirst({
            where: { id },
        });
    }

    findBySlug(slug: string): Promise<Category | null> {
        return this.prisma.category.findFirst({ where: { slug } });
    }

    async delete(id: string) {
        await this.prisma.category.delete({ where: { id } });
    }

    create(input: CreateCategoryInput): Promise<Category> {
        const data = {
            name: input.name,
            slug: input.slug,
            ...(input.parentId !== undefined && { parentId: input.parentId }),
        } as unknown as Prisma.CategoryUncheckedCreateInput;
        return this.prisma.category.create({ data });
    }

    update(id: string, input: UpdateCategoryInput): Promise<Category> {
        return this.prisma.category.update({
            where: { id },
            data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.slug !== undefined && { slug: input.slug }),
                ...(input.parentId !== undefined && { parentId: input.parentId }),
            },
        });
    }

    list(): Promise<Category[]> {
        return this.prisma.category.findMany({
            orderBy: { name: 'asc' },
        });
    }

    countChildren(id: string): Promise<number> {
        return this.prisma.category.count({
            where: { parentId: id },
        });
    }

    countProducts(id: string): Promise<number> {
        return this.prisma.product.count({
            where: { categoryId: id },
        });
    }

    async findAncestors(id: string): Promise<Category[]> {
        const ancestors: Category[] = [];
        const MAX_DEPTH = 50;

        const findById = async (nodeId: string): Promise<Category | null> => {
            return this.prisma.category.findFirst({
                where: { id: nodeId },
            });
        };

        let current: Category | null = await findById(id);
        let depth = 0;

        while (current?.parentId && depth < MAX_DEPTH) {
            const parent: Category | null = await findById(current.parentId);
            if (!parent) break;
            ancestors.push(parent);
            current = parent;
            depth += 1;
        }

        return ancestors;
    }
}