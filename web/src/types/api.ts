// src/types/api.ts
export interface ApiSuccess<T> {
    success: true;
    statusCode: number;
    message: string;
    data: T;
    meta?: Record<string, unknown>;
    traceId?: string;
}

export interface ApiError {
    success: false;
    statusCode: number;
    message: string;
    code: string;
    errors?: Array<{ field?: string; code: string; message: string }>;
    traceId?: string;
}

export interface PaginatedMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}