// src/modules/tenant/application/use-cases/create-tenant.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    TENANT_REPOSITORY,
    type TenantRepositoryPort,
} from '../../domain/ports/tenant.repository.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';
import type { CreateTenantDto } from '../dtos/tenant.dtos.js';

export interface CreateTenantResult {
    tenantId: string;
    name: string;
    slug: string;
    role: 'OWNER';
}

@Injectable()
export class CreateTenantUseCase {
    constructor(
        @Inject(TENANT_REPOSITORY) private readonly tenants: TenantRepositoryPort,
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
    ) { }

    async execute(userId: string, dto: CreateTenantDto): Promise<Result<CreateTenantResult>> {
        const slug = dto.slug ?? this.generateSlug(dto.name);

        const existing = await this.tenants.findBySlug(slug);
        if (existing) {
            return Err(new DomainError(ErrorCode.TENANT_SLUG_TAKEN, 'Slug is already taken'));
        }

        const tenant = await this.tenants.create({ name: dto.name, slug });
        await this.memberships.create({
            userId,
            tenantId: tenant.id,
            role: 'OWNER',
        });

        return Ok({ tenantId: tenant.id, name: tenant.name, slug: tenant.slug, role: 'OWNER' });
    }

    private generateSlug(name: string): string {
        const base = name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 40);
        return `${base || 'tenant'}-${randomBytes(3).toString('hex')}`;
    }
}