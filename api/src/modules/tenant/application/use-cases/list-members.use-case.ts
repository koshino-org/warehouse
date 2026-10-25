// api/src/modules/tenant/application/use-cases/list-members.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';

export interface MemberItem {
    id: string;
    userId: string;
    email: string;
    fullName: string | null;
    role: string;
    joinedAt: Date;
}

export interface ListMembersResult {
    items: MemberItem[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

@Injectable()
export class ListMembersUseCase {
    constructor(
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
    ) { }

    async execute(
        tenantId: string,
        page: number,
        limit: number,
    ): Promise<Result<ListMembersResult>> {
        const { items, total } = await this.memberships.findByTenant(tenantId, {
            skip: (page - 1) * limit,
            take: limit,
        });

        return Ok({
            items: items.map((m) => ({
                id: m.id,
                userId: m.user.id,
                email: m.user.email,
                fullName: m.user.fullName,
                role: m.role,
                joinedAt: m.createdAt,
            })),
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
}