// src/modules/tenant/application/use-cases/list-my-tenants.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';

export interface MyTenantItem {
    tenantId: string;
    name: string;
    slug: string;
    status: string;
    role: string;
}

@Injectable()
export class ListMyTenantsUseCase {
    constructor(
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
    ) { }

    async execute(userId: string): Promise<Result<MyTenantItem[]>> {
        const rows = await this.memberships.findAllByUser(userId);
        return Ok(
            rows.map((r) => ({
                tenantId: r.tenant.id,
                name: r.tenant.name,
                slug: r.tenant.slug,
                status: r.tenant.status,
                role: r.membership.role,
            })),
        );
    }
}