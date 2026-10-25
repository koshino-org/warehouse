// src/modules/tenant/application/use-cases/switch-tenant.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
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
import {
    TOKEN_SERVICE,
    type TokenServicePort,
} from '../../../auth/domain/ports/token.service.js';
import {
    SESSION_REPOSITORY,
    type SessionRepositoryPort
} from '@modules/auth/domain/ports/session.repository.js';

export interface SwitchTenantResult {
    accessToken: string;
    tenant: { id: string; name: string; slug: string; role: string };
}

@Injectable()
export class SwitchTenantUseCase {
    constructor(
        @Inject(TENANT_REPOSITORY) private readonly tenants: TenantRepositoryPort,
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
        @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepositoryPort,
        @Inject(TOKEN_SERVICE) private readonly tokens: TokenServicePort,
    ) { }

    async execute(
        userId: string,
        email: string,
        sessionId: string,
        tenantId: string,
    ): Promise<Result<SwitchTenantResult>> {
        const membership = await this.memberships.findOne(userId, tenantId);
        if (!membership) {
            return Err(
                new DomainError(ErrorCode.MEMBERSHIP_REQUIRED, 'You are not a member of this tenant'),
            );
        }

        const tenant = await this.tenants.findById(tenantId);
        if (!tenant) {
            return Err(new DomainError(ErrorCode.TENANT_NOT_FOUND, 'Tenant not found'));
        }

        if (tenant.status === 'SUSPENDED' || tenant.status === 'CANCELED') {
            return Err(new DomainError(ErrorCode.TENANT_SUSPENDED, 'Tenant is not active'));
        }

        const session = await this.sessions.findById(sessionId);
        if (!session || session.revokedAt || session.expiresAt < new Date()) {
            return Err(new DomainError(ErrorCode.TOKEN_INVALID, 'Session expired'));
        }

        const accessToken = await this.tokens.signAccess({
            sub: userId,
            email,
            sid: sessionId,
            tid: tenant.id,
            role: membership.role,
            ver: session.version,
        });

        return Ok({
            accessToken,
            tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, role: membership.role },
        });
    }
}