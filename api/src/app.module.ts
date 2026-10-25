// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module.js';
import { LoggerModule } from './core/infrastructure/logger/logger.module.js';
import { PrismaModule } from './core/infrastructure/prisma/prisma.module.js';
import { RedisModule } from './core/infrastructure/redis/redis.module.js';
import { MailerModule } from './core/infrastructure/mailer/mailer.module.js';
import { CoreModule } from './core/core.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { TenantModule } from '@modules/tenant/tenant.module.js';
import { AuthCoreModule } from '@modules/auth/auth-core.module.js';
import { WarehouseModule } from '@modules/warehouse/warehouse.module.js';
import { UnitModule } from '@modules/unit/unit.module.js';
import { CategoryModule } from '@modules/category/category.module.js';
import { ProductModule } from '@modules/product/product.module.js';
import { InventoryModule } from '@modules/inventory/inventory.module.js';
import { ReportModule } from '@modules/report/report.module.js';

@Module({
  imports: [
    // Config
    ConfigModule,
    LoggerModule,

    // Infrastructure (globals)
    PrismaModule,
    RedisModule,
    MailerModule,
    AuthCoreModule,
    CoreModule,
    AuthModule,
    TenantModule,
    WarehouseModule,
    UnitModule,
    CategoryModule,
    ProductModule,
    InventoryModule,
    ReportModule,
    HealthModule,
  ],
})
export class AppModule { }