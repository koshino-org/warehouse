// src/modules/tenant/infrastructure/prisma-invitation.repository.ts
/**
 * ⚠️ Invitation عمداً از TENANT_SCOPED_MODELS خارج شده.
 */
import { Inject, Injectable } from '@nestjs/common';
import type {
    Invitation,
    InvitationStatus,
} from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import type {
    CreateInvitationInput,
    InvitationRepositoryPort,
} from '../domain/ports/invitation.repository.js';

@Injectable()
export class PrismaInvitationRepository implements InvitationRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    create(input: CreateInvitationInput): Promise<Invitation> {
        return this.prisma.invitation.create({ data: input });
    }

    findByTokenHash(hash: string): Promise<Invitation | null> {
        return this.prisma.invitation.findUnique({ where: { tokenHash: hash } });
    }

    findPendingByTenantAndEmail(
        tenantId: string,
        email: string,
    ): Promise<Invitation | null> {
        return this.prisma.invitation.findFirst({
            where: {
                tenantId,
                email: email.toLowerCase(),
                status: 'PENDING',
                expiresAt: { gt: new Date() },
            },
        });
    }

    async updateStatus(
        id: string,
        status: InvitationStatus,
        acceptedAt?: Date,
    ): Promise<void> {
        await this.prisma.invitation.update({
            where: { id },
            data: { status, acceptedAt },
        });
    }

    listByTenant(tenantId: string): Promise<Invitation[]> {
        return this.prisma.invitation.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
        });
    }

    listPendingByTenant(tenantId: string): Promise<Invitation[]> {
        return this.prisma.invitation.findMany({
            where: { tenantId, status: 'PENDING', expiresAt: { gt: new Date() } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async revoke(id: string): Promise<void> {
        await this.prisma.invitation.update({
            where: { id },
            data: { status: 'REVOKED' },
        });
    }
}