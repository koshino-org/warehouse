// src/core/shared/context/request-context.ts
import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestStore {
    requestId: string;
    userId?: string;
    tenantId?: string;
    role?: string;
    ip?: string;
    userAgent?: string;
}

class RequestContext {
    private als = new AsyncLocalStorage<RequestStore>();

    run<T>(store: RequestStore, fn: () => T): T {
        return this.als.run(store, fn);
    }

    get(): RequestStore | undefined {
        return this.als.getStore();
    }

    get tenantId(): string | undefined {
        return this.als.getStore()?.tenantId;
    }

    get userId(): string | undefined {
        return this.als.getStore()?.userId;
    }

    patch(partial: Partial<RequestStore>): void {
        const current = this.als.getStore();
        if (current) Object.assign(current, partial);
    }
}

export const requestContext = new RequestContext();