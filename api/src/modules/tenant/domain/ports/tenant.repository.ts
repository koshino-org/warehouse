// src/modules/tenant/domain/ports/tenant.repository.ts
import type { Tenant } from '../../../../generated/prisma/client.js';

export interface CreateTenantInput {
    name: string;
    slug: string;
}

export interface TenantRepositoryPort {
    findById(id: string): Promise<Tenant | null>;
    findBySlug(slug: string): Promise<Tenant | null>;
    create(input: CreateTenantInput): Promise<Tenant>;
    updateStatus(id: string, status: Tenant['status']): Promise<void>;
}

export const TENANT_REPOSITORY = Symbol('TENANT_REPOSITORY');