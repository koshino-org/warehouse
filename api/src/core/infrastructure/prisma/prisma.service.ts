import {
    INestApplication,
    Injectable,
    OnModuleDestroy,
    OnModuleInit,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../../../generated/prisma/client.js';
import { tenantIsolationExtension } from './tenant.extension.js';

function createPrismaClients() {
    const adapter = new PrismaPg({
        connectionString: process.env.DATABASE_URL!,
    });
    const base = new PrismaClient({ adapter });
    const scoped = base.$extends(tenantIsolationExtension);
    return { base, scoped };
}

export type ScopedPrismaClient = ReturnType<typeof createPrismaClients>['scoped'];

/**
 * Type of the transaction client for extended Prisma client.
 * This MUST mirror Prisma's own definition — do not replace with
 * Prisma.TransactionClient (they are structurally incompatible).
 */
export type ScopedTxClient = Omit<
    ScopedPrismaClient,
    '$extends' | '$connect' | '$disconnect' | '$on' | '$use'
>;

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
    private readonly _base: PrismaClient;
    private readonly _scoped: ScopedPrismaClient;

    constructor() {
        const { base, scoped } = createPrismaClients();
        this._base = base;
        this._scoped = scoped;
    }

    // ============================================================
    // Cross-tenant / system models → base client
    // ============================================================
    get user() { return this._base.user; }
    get tenant() { return this._base.tenant; }
    get session() { return this._base.session; }
    get membership() { return this._base.membership; }
    get invitation() { return this._base.invitation; }
    get oAuthAccount() { return this._base.oAuthAccount; }
    get passwordResetToken() { return this._base.passwordResetToken; }
    get emailVerificationToken() { return this._base.emailVerificationToken; }

    // ============================================================
    // Tenant-scoped models → extended client
    // ============================================================
    get warehouse() { return this._scoped.warehouse; }
    get location() { return this._scoped.location; }
    get category() { return this._scoped.category; }
    get unit() { return this._scoped.unit; }
    get product() { return this._scoped.product; }
    get productVariant() { return this._scoped.productVariant; }
    get productImage() { return this._scoped.productImage; }
    get inventory() { return this._scoped.inventory; }
    get stockMovement() { return this._scoped.stockMovement; }
    get auditLog() { return this._scoped.auditLog; }

    // ============================================================
    // Transactions
    // ============================================================

    /**
     * Transaction over CROSS-TENANT models only.
     * (User, Session, Membership, Invitation, tokens)
     *
     * ⚠️ No tenant filter is applied — use only for system-level ops.
     */
    async systemTransaction<T>(
        fn: (tx: ScopedTxClient) => Promise<T>,
    ): Promise<T> {
        // We use the extended client's tx so that the fn signature matches
        // whichever client variant the caller uses. Tenant filter only kicks
        // in when the model is in TENANT_SCOPED_MODELS (system models unaffected).
        return this._scoped.$transaction(fn) as Promise<T>;
    }

    /**
     * Transaction over TENANT-SCOPED models.
     * (Warehouse, Product, Inventory, StockMovement, ...)
     *
     * Inside `fn`, all ops on tenant-scoped models are auto-filtered
     * by requestContext.tenantId via tenantIsolationExtension.
     */
    async tenantTransaction<T>(
        fn: (tx: ScopedTxClient) => Promise<T>,
    ): Promise<T> {
        return this._scoped.$transaction(fn) as Promise<T>;
    }

    // ============================================================
    // Lifecycle
    // ============================================================

    async onModuleInit(): Promise<void> {
        await this._base.$connect();
    }

    async onModuleDestroy(): Promise<void> {
        await this._base.$disconnect();
    }

    async enableShutdownHooks(app: INestApplication): Promise<void> {
        process.on('beforeExit', async () => {
            await app.close();
        });
    }

    async tenantRawQuery<Row>(query: Prisma.Sql): Promise<Row[]> {
        return this._base.$queryRaw<Row[]>(query) as Promise<Row[]>;
    }
}