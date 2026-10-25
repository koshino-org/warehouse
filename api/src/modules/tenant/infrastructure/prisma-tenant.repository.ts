// src/modules/tenant/infrastructure/prisma-tenant.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import type { Tenant } from '../../../generated/prisma/client.js';
import type {
    CreateTenantInput,
    TenantRepositoryPort,
} from '../domain/ports/tenant.repository.js';

@Injectable()
export class PrismaTenantRepository implements TenantRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<Tenant | null> {
        // Tenant خودش scoped نیست (خودش ریشه است)
        return this.prisma.tenant.findUnique({ where: { id } });
    }

    findBySlug(slug: string): Promise<Tenant | null> {
        return this.prisma.tenant.findUnique({ where: { slug } });
    }

    create(input: CreateTenantInput): Promise<Tenant> {
        return this.prisma.tenant.create({
            data: {
                name: input.name,
                slug: input.slug,
                status: 'TRIAL',
                trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            },
        });
    }

    async updateStatus(id: string, status: Tenant['status']): Promise<void> {
        await this.prisma.tenant.update({ where: { id }, data: { status } });
    }
}