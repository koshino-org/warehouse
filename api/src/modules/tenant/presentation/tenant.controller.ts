// src/modules/tenant/presentation/tenant.controller.ts
import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Param,
    Patch,
    Post,
    Delete,
    Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../../../core/shared/pipes/zod-validation.pipe.js';
import { CurrentUser } from '../../../core/shared/decorators/current-user.decorator.js';
import { CurrentTenant } from '../../../core/shared/decorators/current-tenant.decorator.js';
import { TenantScoped } from '../../../core/shared/decorators/tenant-scoped.decorator.js';
import { Roles } from '../../../core/shared/decorators/roles.decorator.js';
import { unwrap } from '../../../core/shared/utils/unwrap.js';
import type { AccessTokenPayload } from '../../auth/domain/ports/token.service.js';
import { CreateTenantUseCase } from '../application/use-cases/create-tenant.use-case.js';
import { ListMyTenantsUseCase } from '../application/use-cases/list-my-tenants.use-case.js';
import { SwitchTenantUseCase } from '../application/use-cases/switch-tenant.use-case.js';
import { InviteUserUseCase } from '../application/use-cases/invite-user.use-case.js';
import { AcceptInvitationUseCase } from '../application/use-cases/accept-invitation.use-case.js';
import { ListMembersUseCase } from '../application/use-cases/list-members.use-case.js';
import { UpdateMemberRoleUseCase } from '../application/use-cases/update-member-role.use-case.js';
import { RemoveMemberUseCase } from '../application/use-cases/remove-member.use-case.js';
import {
    AcceptInvitationSchema,
    CreateTenantSchema,
    InviteUserSchema,
    ListMembersSchema,
    SwitchTenantSchema,
    UpdateMemberRoleSchema,
    type AcceptInvitationDto,
    type CreateTenantDto,
    type InviteUserDto,
    type ListMembersDto,
    type SwitchTenantDto,
    type UpdateMemberRoleDto,
} from '../application/dtos/tenant.dtos.js';
import { ListInvitationsUseCase } from '../application/use-cases/list-invitations.use-case.js';
import { RevokeInvitationUseCase } from '../application/use-cases/revoke-invitation.use-case.js';

@Controller('tenants')
export class TenantController {
    constructor(
        @Inject(CreateTenantUseCase) private readonly createTenant: CreateTenantUseCase,
        @Inject(ListMyTenantsUseCase) private readonly listMyTenants: ListMyTenantsUseCase,
        @Inject(SwitchTenantUseCase) private readonly switchTenant: SwitchTenantUseCase,
        @Inject(InviteUserUseCase) private readonly inviteUser: InviteUserUseCase,
        @Inject(AcceptInvitationUseCase) private readonly acceptInvitation: AcceptInvitationUseCase,
        @Inject(ListMembersUseCase) private readonly listMembers: ListMembersUseCase,
        @Inject(UpdateMemberRoleUseCase) private readonly updateMemberRole: UpdateMemberRoleUseCase,
        @Inject(RemoveMemberUseCase) private readonly removeMember: RemoveMemberUseCase,
        @Inject(ListInvitationsUseCase) private readonly listInvitations: ListInvitationsUseCase,
        @Inject(RevokeInvitationUseCase) private readonly revokeInvitation: RevokeInvitationUseCase,
    ) { }

    // ---------- Cross-tenant ----------

    @Post()
    async create(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(CreateTenantSchema)) dto: CreateTenantDto,
    ) {
        return unwrap(await this.createTenant.execute(user.sub, dto));
    }

    @Get('me')
    async mine(@CurrentUser() user: AccessTokenPayload) {
        return unwrap(await this.listMyTenants.execute(user.sub));
    }

    @Post('switch')
    @HttpCode(HttpStatus.OK)
    async switch(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(SwitchTenantSchema)) dto: SwitchTenantDto,
    ) {
        return unwrap(
            await this.switchTenant.execute(user.sub, user.email, user.sid, dto.tenantId),
        );
    }

    @Post('invitations/accept')
    @HttpCode(HttpStatus.OK)
    async accept(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(AcceptInvitationSchema)) dto: AcceptInvitationDto,
    ) {
        return unwrap(await this.acceptInvitation.execute(user.sub, user.email, dto.token));
    }

    // ---------- Tenant-scoped ----------

    @TenantScoped()
    @Roles('ADMIN')
    @Post('members/invite')
    async invite(
        @CurrentUser() user: AccessTokenPayload,
        @CurrentTenant() tenant: { tenantId: string },
        @Body(new ZodValidationPipe(InviteUserSchema)) dto: InviteUserDto,
    ) {
        return unwrap(await this.inviteUser.execute(tenant.tenantId, user.sub, dto));
    }

    @TenantScoped()
    @Roles('MANAGER')
    @Get('members')
    async members(
        @CurrentTenant() tenant: { tenantId: string },
        @Query(new ZodValidationPipe(ListMembersSchema)) q: ListMembersDto,
    ) {
        return unwrap(await this.listMembers.execute(tenant.tenantId, q.page, q.limit));
    }

    @TenantScoped()
    @Roles('ADMIN')
    @Patch('members/:userId/role')
    async updateRole(
        @CurrentUser() user: AccessTokenPayload,
        @CurrentTenant() tenant: { tenantId: string },
        @Param('userId') targetUserId: string,
        @Body(new ZodValidationPipe(UpdateMemberRoleSchema)) dto: UpdateMemberRoleDto,
    ) {
        unwrap(
            await this.updateMemberRole.execute(tenant.tenantId, user.sub, targetUserId, dto.role),
        );
    }

    @TenantScoped()
    @Roles('ADMIN')
    @Delete('members/:userId')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(
        @CurrentUser() user: AccessTokenPayload,
        @CurrentTenant() tenant: { tenantId: string },
        @Param('userId') targetUserId: string,
    ) {
        unwrap(await this.removeMember.execute(tenant.tenantId, user.sub, targetUserId));
    }

    @TenantScoped()
    @Roles('ADMIN')
    @Get('invitations')
    async invitations(@CurrentTenant() tenant: { tenantId: string }) {
        return unwrap(await this.listInvitations.execute(tenant.tenantId));
    }

    @TenantScoped()
    @Roles('ADMIN')
    @Delete('invitations/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async revokeInv(
        @CurrentTenant() tenant: { tenantId: string },
        @Param('id') id: string,
    ) {
        unwrap(await this.revokeInvitation.execute(tenant.tenantId, id));
    }
}