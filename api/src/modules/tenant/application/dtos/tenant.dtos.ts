// src/modules/tenant/application/dtos/tenant.dtos.ts
import { z } from 'zod';

const roleSchema = z.enum(['ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER']);

const slugSchema = z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with dashes');

export const CreateTenantSchema = z.object({
    name: z.string().min(2).max(120),
    slug: slugSchema.optional(),
});
export type CreateTenantDto = z.infer<typeof CreateTenantSchema>;

export const SwitchTenantSchema = z.object({
    tenantId: z.string().min(1),
});
export type SwitchTenantDto = z.infer<typeof SwitchTenantSchema>;

export const InviteUserSchema = z.object({
    email: z.string().email().transform((v) => v.toLowerCase()),
    role: roleSchema,
});
export type InviteUserDto = z.infer<typeof InviteUserSchema>;

export const AcceptInvitationSchema = z.object({
    token: z.string().min(1),
});
export type AcceptInvitationDto = z.infer<typeof AcceptInvitationSchema>;

export const UpdateMemberRoleSchema = z.object({
    role: roleSchema,
});
export type UpdateMemberRoleDto = z.infer<typeof UpdateMemberRoleSchema>;

export const ListMembersSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListMembersDto = z.infer<typeof ListMembersSchema>;