import { Prisma } from '../../../generated/prisma/client.js';
import { requestContext } from '../../shared/context/request-context.js';

/**
 * ⚠️ SECURITY: Models that MUST be tenant-scoped on every operation.
 *
 * - Each new model with a `tenantId` field MUST be added here.
 * - Failing to do so will leak data across tenants.
 * - See test/prisma/tenant-isolation.spec.ts for coverage tests.
 */
const TENANT_SCOPED_MODELS = new Set<Prisma.ModelName>([
    'Warehouse',
    'Location',
    'Category',
    'Unit',
    'Product',
    'ProductVariant',
    'ProductImage',
    'Inventory',
    'StockMovement',
    'AuditLog',
]);

// Operations that accept a `where` clause and must be tenant-filtered.
const OPS_WITH_WHERE = new Set([
    'findFirst',
    'findFirstOrThrow',
    'findMany',
    'findUnique',
    'findUniqueOrThrow',
    'count',
    'aggregate',
    'groupBy',
    'update',
    'updateMany',
    'updateManyAndReturn',
    'delete',
    'deleteMany',
]);

// Operations that mutate `data` (and must reject tenantId changes).
const UPDATE_OPS = new Set([
    'update',
    'updateMany',
    'updateManyAndReturn',
]);

const CREATE_OPS = new Set([
    'create',
    'createMany',
    'createManyAndReturn',
]);

/**
 * Recursively scans `data` for a `tenantId` key.
 *
 * @param data - the Prisma `data` payload (or any nested value)
 * @param depth - recursion guard (default 0, max 10)
 * @param checkCurrentLevel - if false, ignores tenantId at the top level only
 *                            (used for `create`, where the top-level tenantId
 *                            is forcibly overridden by the extension)
 * @returns the path to the leaked key (e.g. "variants.create[].tenantId"), or null
 */
function findTenantIdInData(
    data: unknown,
    depth = 0,
    checkCurrentLevel = true,
): string | null {
    if (depth > 10) return null;
    if (!data || typeof data !== 'object') return null;

    if (Array.isArray(data)) {
        for (const item of data) {
            const found = findTenantIdInData(item, depth + 1, checkCurrentLevel);
            if (found) return found;
        }
        return null;
    }

    const obj = data as Record<string, unknown>;
    if (checkCurrentLevel && 'tenantId' in obj) return 'tenantId';

    for (const key of Object.keys(obj)) {
        if (key === 'tenantId') continue;
        const found = findTenantIdInData(obj[key], depth + 1, true);
        if (found) return `${key}.${found}`;
    }
    return null;
}

export const tenantIsolationExtension = Prisma.defineExtension({
    name: 'tenant-isolation',
    query: {
        $allModels: {
            async $allOperations({ model, operation, args, query }) {
                // Non-tenant-scoped models pass through untouched.
                if (!model || !TENANT_SCOPED_MODELS.has(model as Prisma.ModelName)) {
                    return query(args);
                }

                // FAIL-CLOSED: no context → reject.
                const tenantId = requestContext.tenantId;
                if (!tenantId) {
                    throw new Error(
                        `SECURITY: Tenant-scoped operation "${model}.${operation}" executed without tenant context. ` +
                        `The endpoint must be protected by @TenantScoped() and the session must be valid.`,
                    );
                }

                const a = args as Record<string, unknown>;

                // ------------------------------------------------------------
                // 1. Inject tenantId into WHERE
                // ------------------------------------------------------------
                if (OPS_WITH_WHERE.has(operation)) {
                    a.where = { ...(a.where as object | undefined), tenantId };
                }

                // ------------------------------------------------------------
                // 2. UPDATE / UPSERT.update — block tenantId changes
                // ------------------------------------------------------------
                if (UPDATE_OPS.has(operation)) {
                    const data = a.data as Record<string, unknown> | undefined;
                    if (data && 'tenantId' in data) {
                        throw new Error(
                            `SECURITY: Changing tenantId is forbidden on ${model}.${operation}. ` +
                            `Tenant ownership is immutable.`,
                        );
                    }
                    const leak = findTenantIdInData(data);
                    if (leak) {
                        throw new Error(
                            `SECURITY: Nested tenantId override detected on ${model}.${operation} at "${leak}".`,
                        );
                    }
                }

                // ------------------------------------------------------------
                // 3. CREATE — override tenantId at top level, block nested injection
                // ------------------------------------------------------------
                if (operation === 'create') {
                    const data = a.data as Record<string, unknown> | undefined;
                    if (data) {
                        // Top-level tenantId is silently overridden (safe).
                        // Any nested tenantId is rejected (unsafe).
                        const leak = findTenantIdInData(data, 0, false);
                        if (leak) {
                            throw new Error(
                                `SECURITY: Nested tenantId override detected on ${model}.create at "${leak}". ` +
                                `Only the extension may set tenantId.`,
                            );
                        }
                        a.data = { ...data, tenantId };
                    }
                }

                // ------------------------------------------------------------
                // 4. BULK CREATE (createMany / createManyAndReturn)
                // ------------------------------------------------------------
                if (operation === 'createMany' || operation === 'createManyAndReturn') {
                    const data = a.data;
                    if (Array.isArray(data)) {
                        a.data = data.map((row) => {
                            const leak = findTenantIdInData(row, 0, false);
                            if (leak) {
                                throw new Error(
                                    `SECURITY: Nested tenantId override detected on ${model}.${operation} at "${leak}".`,
                                );
                            }
                            return { ...(row as object), tenantId };
                        });
                    } else if (data && typeof data === 'object') {
                        a.data = { ...(data as object), tenantId };
                    }
                }

                // ------------------------------------------------------------
                // 5. UPSERT — scoped WHERE, safe CREATE, immutable UPDATE
                // ------------------------------------------------------------
                if (operation === 'upsert') {
                    a.where = { ...(a.where as object | undefined), tenantId };

                    const create = a.create as Record<string, unknown> | undefined;
                    if (create) {
                        const leak = findTenantIdInData(create, 0, false);
                        if (leak) {
                            throw new Error(
                                `SECURITY: Nested tenantId override in ${model}.upsert.create at "${leak}".`,
                            );
                        }
                        a.create = { ...create, tenantId };
                    }

                    const update = a.update as Record<string, unknown> | undefined;
                    if (update) {
                        if ('tenantId' in update) {
                            throw new Error(
                                `SECURITY: Changing tenantId is forbidden on ${model}.upsert.`,
                            );
                        }
                        const leak = findTenantIdInData(update);
                        if (leak) {
                            throw new Error(
                                `SECURITY: Nested tenantId override in ${model}.upsert.update at "${leak}".`,
                            );
                        }
                    }
                }

                return query(a);
            },
        },
    },
});