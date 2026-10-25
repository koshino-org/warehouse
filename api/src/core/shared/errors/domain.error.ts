// src/core/shared/errors/domain.error.ts
import { ErrorCode } from './error-codes.js';

export class DomainError extends Error {
    constructor(
        public readonly code: ErrorCode,
        message: string,
        public readonly details?: unknown,
    ) {
        super(message);
        this.name = 'DomainError';
    }
}

export class NotFoundError extends DomainError {
    constructor(entity: string, id?: string) {
        super(
            ErrorCode.NOT_FOUND,
            id ? `${entity} with id "${id}" not found` : `${entity} not found`,
        );
    }
}

export class ValidationError extends DomainError {
    constructor(message: string, details?: unknown) {
        super(ErrorCode.VALIDATION_ERROR, message, details);
    }
}

export class ConflictError extends DomainError {
    constructor(code: ErrorCode, message: string) {
        super(code, message);
    }
}

export class ForbiddenError extends DomainError {
    constructor(code: ErrorCode = ErrorCode.FORBIDDEN, message = 'Forbidden') {
        super(code, message);
    }
}

export class UnauthorizedError extends DomainError {
    constructor(code: ErrorCode = ErrorCode.UNAUTHORIZED, message = 'Unauthorized') {
        super(code, message);
    }
}