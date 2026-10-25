// src/core/shared/interceptors/response.interceptor.ts
import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { requestContext } from '../context/request-context.js';

export interface ApiResponse<T> {
    success: true;
    statusCode: number;
    message: string;
    data: T;
    meta?: Record<string, unknown>;
    traceId?: string;
}

export interface PaginatedResult<T> {
    items: T[];
    meta: { page: number; limit: number; total: number; totalPages: number };
    message?: string;
}

function isPaginated(value: unknown): value is PaginatedResult<unknown> {
    return (
        typeof value === 'object' &&
        value !== null &&
        'items' in value &&
        'meta' in value &&
        Array.isArray((value as { items: unknown }).items)
    );
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<unknown>> {
    intercept(
        context: ExecutionContext,
        next: CallHandler<T>,
    ): Observable<ApiResponse<unknown>> {
        const res = context.switchToHttp().getResponse();
        const statusCode: number = res.statusCode ?? 200;
        const traceId = requestContext.get()?.requestId;

        return next.handle().pipe(
            map((payload): ApiResponse<unknown> => {
                if (isPaginated(payload)) {
                    return {
                        success: true,
                        statusCode,
                        message: payload.message ?? 'OK',
                        data: payload.items,
                        meta: payload.meta as unknown as Record<string, unknown>,
                        traceId,
                    };
                }

                return {
                    success: true,
                    statusCode,
                    message: 'OK',
                    data: payload as unknown,
                    traceId,
                };
            }),
        );
    }
}