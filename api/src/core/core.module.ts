// src/core/core.module.ts
import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './shared/guards/jwt-auth.guard.js';
import { TenantGuard } from './shared/guards/tenant.guard.js';
import { RolesGuard } from './shared/guards/roles.guard.js';

@Global()
@Module({
    providers: [
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: TenantGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
    ],
})
export class CoreModule { }