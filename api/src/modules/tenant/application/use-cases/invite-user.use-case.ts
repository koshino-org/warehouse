// src/modules/tenant/application/use-cases/invite-user.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';
import {
    INVITATION_REPOSITORY,
    type InvitationRepositoryPort,
} from '../../domain/ports/invitation.repository.js';
import {
    TENANT_REPOSITORY,
    type TenantRepositoryPort,
} from '../../domain/ports/tenant.repository.js';
import { MailerService } from '../../../../core/infrastructure/mailer/mailer.service.js';
import { renderInvitationEmail } from '../../infrastructure/emails/invitation.template.js';
import type { InviteUserDto } from '../dtos/tenant.dtos.js';
import type { MembershipRole } from '../../../../generated/prisma/client.js';

export interface InviteUserResult {
    invitationId: string;
    email: string;
    role: MembershipRole;
    expiresAt: Date;
}

@Injectable()
export class InviteUserUseCase {
    constructor(
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
        @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepositoryPort,
        @Inject(TENANT_REPOSITORY) private readonly tenants: TenantRepositoryPort,
        @Inject(MailerService) private readonly mailer: MailerService,
        @Inject(ConfigService) private readonly config: ConfigService,
    ) { }

    async execute(
        tenantId: string,
        inviterUserId: string,
        dto: InviteUserDto,
    ): Promise<Result<InviteUserResult>> {
        const tenant = await this.tenants.findById(tenantId);
        if (!tenant) {
            return Err(new DomainError(ErrorCode.TENANT_NOT_FOUND, 'Tenant not found'));
        }

        // آیا کاربر از قبل عضو است؟
        const existingInvite = await this.invitations.findPendingByTenantAndEmail(
            tenantId,
            dto.email,
        );
        if (existingInvite) {
            return Err(
                new DomainError(ErrorCode.CONFLICT, 'A pending invitation already exists for this email'),
            );
        }

        const rawToken = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7d

        const invitation = await this.invitations.create({
            tenantId,
            email: dto.email,
            role: dto.role,
            tokenHash,
            invitedById: inviterUserId,
            expiresAt,
        });

        const appUrl = this.config.getOrThrow<string>('APP_URL');
        const acceptUrl = `${appUrl}/invitations/${rawToken}/accept`;

        await this.mailer.send({
            to: dto.email,
            subject: `You're invited to ${tenant.name} on koshino`,
            html: renderInvitationEmail({
                tenantName: tenant.name,
                role: dto.role,
                acceptUrl,
            }),
        });

        return Ok({
            invitationId: invitation.id,
            email: invitation.email,
            role: invitation.role,
            expiresAt: invitation.expiresAt,
        });
    }
}