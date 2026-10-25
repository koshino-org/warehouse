// src/core/shared/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import type { MembershipRole } from '../../../generated/prisma/client.js';

export const ROLES_KEY = 'roles';
/**
 * حداقل نقش مورد نیاز. با سلسله‌مراتب:
 * VIEWER < OPERATOR < MANAGER < ADMIN < OWNER
 */
export const Roles = (minimum: MembershipRole) => SetMetadata(ROLES_KEY, minimum);