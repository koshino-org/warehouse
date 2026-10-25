// src/modules/tenant/infrastructure/prisma-membership.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import type { Membership, MembershipRole } from '../../../generated/prisma/client.js';
import type {
    CreateMembershipInput,
    MembershipRepositoryPort,
    MembershipWithTenant,
} from '../domain/ports/membership.repository.js';

@Injectable()
export class PrismaMembershipRepository implements MembershipRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    async findAllByUser(userId: string): Promise<MembershipWithTenant[]> {
        const rows = await this.prisma.membership.findMany({
            where: { userId },
            include: {
                tenant: { select: { id: true, name: true, slug: true, status: true } },
            },
            orderBy: { createdAt: 'asc' },
        });

        return rows.map((r) => ({
            membership: {
                id: r.id,
                userId: r.userId,
                tenantId: r.tenantId,
                role: r.role,
                createdAt: r.createdAt,
                updatedAt: r.updatedAt,
            },
            tenant: r.tenant,
        }));
    }

    findOne(userId: string, tenantId: string): Promise<Membership | null> {
        return this.prisma.membership.findUnique({
            where: { userId_tenantId: { userId, tenantId } },
        });
    }

    async findByTenant(tenantId: string, params?: { skip?: number; take?: number }) {
        const [rows, total] = await Promise.all([
            this.prisma.membership.findMany({
                where: { tenantId },
                include: { user: { select: { id: true, email: true, fullName: true } } },
                orderBy: { createdAt: 'asc' },
                skip: params?.skip ?? 0,
                take: params?.take ?? 50,
            }),
            this.prisma.membership.count({ where: { tenantId } }),
        ]);
        return { items: rows, total };
    }

    create(input: CreateMembershipInput): Promise<Membership> {
        return this.prisma.membership.create({ data: input });
    }

    updateRole(id: string, role: MembershipRole): Promise<Membership> {
        return this.prisma.membership.update({ where: { id }, data: { role } });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.membership.delete({ where: { id } });
    }

    countOwners(tenantId: string): Promise<number> {
        return this.prisma.membership.count({ where: { tenantId, role: 'OWNER' } });
    }
}