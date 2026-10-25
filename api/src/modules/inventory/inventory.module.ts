// src/modules/inventory/inventory.module.ts
import { Module } from '@nestjs/common';
import { InventoryController } from './presentation/inventory.controller.js';
import { StockInUseCase } from './application/use-cases/stock-in.use-case.js';
import { StockOutUseCase } from './application/use-cases/stock-out.use-case.js';
import { TransferStockUseCase } from './application/use-cases/transfer-stock.use-case.js';
import { SetInventoryLimitsUseCase } from './application/use-cases/set-inventory-limits.use-case.js';
import { ListInventoryUseCase } from './application/use-cases/list-inventory.use-case.js';
import { ListMovementsUseCase } from './application/use-cases/list-movements.use-case.js';
import { GetVariantStockUseCase } from './application/use-cases/get-variant-stock.use-case.js';
import { PrismaInventoryRepository } from './infrastructure/prisma-inventory.repository.js';
import { PrismaStockMovementRepository } from './infrastructure/prisma-stock-movement.repository.js';
import { INVENTORY_REPOSITORY } from './domain/ports/inventory.repository.js';
import { STOCK_MOVEMENT_REPOSITORY } from './domain/ports/stock-movement.repository.js';

@Module({
    controllers: [InventoryController],
    providers: [
        StockInUseCase,
        StockOutUseCase,
        TransferStockUseCase,
        SetInventoryLimitsUseCase,
        ListInventoryUseCase,
        ListMovementsUseCase,
        GetVariantStockUseCase,
        { provide: INVENTORY_REPOSITORY, useClass: PrismaInventoryRepository },
        { provide: STOCK_MOVEMENT_REPOSITORY, useClass: PrismaStockMovementRepository },
    ],
    exports: [INVENTORY_REPOSITORY, STOCK_MOVEMENT_REPOSITORY],
})
export class InventoryModule { }