// src/modules/inventory/presentation/inventory.controller.ts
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
    Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../../../core/shared/pipes/zod-validation.pipe.js';
import { TenantScoped } from '../../../core/shared/decorators/tenant-scoped.decorator.js';
import { Roles } from '../../../core/shared/decorators/roles.decorator.js';
import { CurrentUser } from '../../../core/shared/decorators/current-user.decorator.js';
import { unwrap } from '../../../core/shared/utils/unwrap.js';
import type { AccessTokenPayload } from '../../auth/domain/ports/token.service.js';
import { StockInUseCase } from '../application/use-cases/stock-in.use-case.js';
import { StockOutUseCase } from '../application/use-cases/stock-out.use-case.js';
import { TransferStockUseCase } from '../application/use-cases/transfer-stock.use-case.js';
import { SetInventoryLimitsUseCase } from '../application/use-cases/set-inventory-limits.use-case.js';
import { ListInventoryUseCase } from '../application/use-cases/list-inventory.use-case.js';
import { ListMovementsUseCase } from '../application/use-cases/list-movements.use-case.js';
import { GetVariantStockUseCase } from '../application/use-cases/get-variant-stock.use-case.js';
import {
    ListInventorySchema,
    ListMovementsSchema,
    SetLimitsSchema,
    StockInSchema,
    StockOutSchema,
    TransferSchema,
    type ListInventoryDto,
    type ListMovementsDto,
    type SetLimitsDto,
    type StockInDto,
    type StockOutDto,
    type TransferDto,
} from '../application/dtos/inventory.dtos.js';

@TenantScoped()
@Controller('inventory')
export class InventoryController {
    constructor(
        @Inject(StockInUseCase) private readonly stockIn: StockInUseCase,
        @Inject(StockOutUseCase) private readonly stockOut: StockOutUseCase,
        @Inject(TransferStockUseCase) private readonly transferStock: TransferStockUseCase,
        @Inject(SetInventoryLimitsUseCase) private readonly setLimits: SetInventoryLimitsUseCase,
        @Inject(ListInventoryUseCase) private readonly listInventory: ListInventoryUseCase,
        @Inject(ListMovementsUseCase) private readonly listMovements: ListMovementsUseCase,
        @Inject(GetVariantStockUseCase) private readonly getVariantStock: GetVariantStockUseCase,
    ) { }

    // ---------- Stock operations ----------

    @Post('in')
    @Roles('OPERATOR')
    async stockInHandler(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(StockInSchema)) dto: StockInDto,
    ) {
        return unwrap(await this.stockIn.execute(dto, user.sub));
    }

    @Post('out')
    @Roles('OPERATOR')
    async stockOutHandler(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(StockOutSchema)) dto: StockOutDto,
    ) {
        return unwrap(await this.stockOut.execute(dto, user.sub));
    }

    @Post('transfer')
    @Roles('OPERATOR')
    async transferHandler(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(TransferSchema)) dto: TransferDto,
    ) {
        return unwrap(await this.transferStock.execute(dto, user.sub));
    }

    // ---------- Inventory read ----------

    @Get()
    async list(
        @Query(new ZodValidationPipe(ListInventorySchema)) q: ListInventoryDto,
    ) {
        return unwrap(await this.listInventory.execute(q));
    }

    @Get('variants/:variantId/stock')
    async variantStock(@Param('variantId') variantId: string) {
        return unwrap(await this.getVariantStock.execute(variantId));
    }

    // ---------- Limits ----------

    @Patch(':inventoryId/limits')
    @Roles('MANAGER')
    @HttpCode(HttpStatus.NO_CONTENT)
    async setLimitsHandler(
        @Param('inventoryId') inventoryId: string,
        @Body(new ZodValidationPipe(SetLimitsSchema)) dto: SetLimitsDto,
    ) {
        unwrap(await this.setLimits.execute(inventoryId, dto));
    }

    // ---------- Movements ledger ----------

    @Get('movements')
    async movements(
        @Query(new ZodValidationPipe(ListMovementsSchema)) q: ListMovementsDto,
    ) {
        return unwrap(await this.listMovements.execute(q));
    }
}