// src/modules/tenant/tenant.module.ts
import { Module } from '@nestjs/common';
import { TenantController } from './presentation/tenant.controller.js';
import { CreateTenantUseCase } from './application/use-cases/create-tenant.use-case.js';
import { ListMyTenantsUseCase } from './application/use-cases/list-my-tenants.use-case.js';
import { SwitchTenantUseCase } from './application/use-cases/switch-tenant.use-case.js';
import { InviteUserUseCase } from './application/use-cases/invite-user.use-case.js';
import { AcceptInvitationUseCase } from './application/use-cases/accept-invitation.use-case.js';
import { ListMembersUseCase } from './application/use-cases/list-members.use-case.js';
import { UpdateMemberRoleUseCase } from './application/use-cases/update-member-role.use-case.js';
import { RemoveMemberUseCase } from './application/use-cases/remove-member.use-case.js';
import { PrismaTenantRepository } from './infrastructure/prisma-tenant.repository.js';
import { PrismaMembershipRepository } from './infrastructure/prisma-membership.repository.js';
import { PrismaInvitationRepository } from './infrastructure/prisma-invitation.repository.js';
import { TENANT_REPOSITORY } from './domain/ports/tenant.repository.js';
import { MEMBERSHIP_REPOSITORY } from './domain/ports/membership.repository.js';
import { INVITATION_REPOSITORY } from './domain/ports/invitation.repository.js';
import { ListInvitationsUseCase } from './application/use-cases/list-invitations.use-case.js';
import { RevokeInvitationUseCase } from './application/use-cases/revoke-invitation.use-case.js';

@Module({
    controllers: [TenantController],
    providers: [
        CreateTenantUseCase,
        ListMyTenantsUseCase,
        SwitchTenantUseCase,
        InviteUserUseCase,
        AcceptInvitationUseCase,
        ListMembersUseCase,
        UpdateMemberRoleUseCase,
        RemoveMemberUseCase,
        ListInvitationsUseCase,
        RevokeInvitationUseCase,

        { provide: TENANT_REPOSITORY, useClass: PrismaTenantRepository },
        { provide: MEMBERSHIP_REPOSITORY, useClass: PrismaMembershipRepository },
        { provide: INVITATION_REPOSITORY, useClass: PrismaInvitationRepository },
    ],
    exports: [
        TENANT_REPOSITORY,
        MEMBERSHIP_REPOSITORY,
        INVITATION_REPOSITORY,
    ],
})
export class TenantModule { }