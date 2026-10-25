// src/core/shared/filters/all-exceptions.filter.ts
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { ZodError } from 'zod';
import { Prisma } from '../../../generated/prisma/client.js';
import { Request, Response } from 'express';
import { DomainError } from '../errors/domain.error.js';
import { ErrorCode } from '../errors/error-codes.js';
import { requestContext } from '../context/request-context.js';

interface ErrorBody {
    success: false;
    statusCode: number;
    message: string;
    code: string;
    errors?: Array<{ field?: string; code: string; message: string }>;
    traceId?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();
        const req = ctx.getRequest<Request>();
        const traceId = requestContext.get()?.requestId;

        const body = this.buildBody(exception, req, traceId);

        if (body.statusCode >= 500) {
            this.logger.error(
                { err: exception, path: req.url, traceId },
                'Unhandled exception',
            );
        } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
            // خطاهای Prisma رو همیشه لاگ کن (حتی 400 و 409)
            this.logger.error(
                {
                    prismaCode: exception.code,
                    prismaMeta: exception.meta,
                    prismaMessage: exception.message,
                    path: req.url,
                    traceId,
                },
                `Prisma error ${exception.code}`,
            );
        } else if (exception instanceof DomainError) {
            this.logger.debug(
                { domainCode: exception.code, path: req.url, traceId },
                'Domain error',
            );
        }

        res.status(body.statusCode).json(body);
    }

    private buildBody(exception: unknown, req: Request, traceId?: string): ErrorBody {
        if (exception instanceof ZodError) {
            return {
                success: false,
                statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                message: 'Validation failed',
                code: ErrorCode.VALIDATION_ERROR,
                errors: exception.issues.map((i) => ({
                    field: i.path.join('.'),
                    code: i.code,
                    message: i.message,
                })),
                traceId,
            };
        }

        if (exception instanceof DomainError) {
            return {
                success: false,
                statusCode: this.statusFromDomain(exception),
                message: exception.message,
                code: exception.code,
                traceId,
            };
        }

        if (exception instanceof Prisma.PrismaClientKnownRequestError) {
            return this.fromPrisma(exception, traceId);
        }

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const resp = exception.getResponse();
            const message =
                typeof resp === 'string'
                    ? resp
                    : ((resp as { message?: string | string[] }).message ?? exception.message);
            return {
                success: false,
                statusCode: status,
                message: Array.isArray(message) ? message.join(', ') : message,
                code: this.codeFromStatus(status),
                traceId,
            };
        }

        return {
            success: false,
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Internal server error',
            code: ErrorCode.INTERNAL_ERROR,
            traceId,
        };
    }

    private statusFromDomain(err: DomainError): number {
        switch (err.code) {
            case ErrorCode.NOT_FOUND:
            case ErrorCode.TENANT_NOT_FOUND:
            case ErrorCode.WAREHOUSE_NOT_FOUND:
            case ErrorCode.VARIANT_NOT_FOUND:
                return HttpStatus.NOT_FOUND;
            case ErrorCode.UNAUTHORIZED:
            case ErrorCode.INVALID_CREDENTIALS:
            case ErrorCode.TOKEN_EXPIRED:
            case ErrorCode.TOKEN_INVALID:
            case ErrorCode.EMAIL_NOT_VERIFIED:
                return HttpStatus.UNAUTHORIZED;
            case ErrorCode.FORBIDDEN:
            case ErrorCode.INSUFFICIENT_ROLE:
            case ErrorCode.MEMBERSHIP_REQUIRED:
            case ErrorCode.ACCOUNT_DISABLED:
            case ErrorCode.TENANT_SUSPENDED:
                return HttpStatus.FORBIDDEN;
            case ErrorCode.CONFLICT:
            case ErrorCode.EMAIL_ALREADY_EXISTS:
            case ErrorCode.TENANT_SLUG_TAKEN:
            case ErrorCode.SKU_ALREADY_EXISTS:
                return HttpStatus.CONFLICT;
            case ErrorCode.INSUFFICIENT_STOCK:
            case ErrorCode.INVALID_MOVEMENT:
                return HttpStatus.UNPROCESSABLE_ENTITY;
            case ErrorCode.RATE_LIMITED:
                return HttpStatus.TOO_MANY_REQUESTS;
            case ErrorCode.VALIDATION_ERROR:
                return HttpStatus.UNPROCESSABLE_ENTITY;

            case ErrorCode.WAREHOUSE_NOT_FOUND:
            case ErrorCode.LOCATION_NOT_FOUND:
                return HttpStatus.NOT_FOUND;
            case ErrorCode.WAREHOUSE_CODE_TAKEN:
            case ErrorCode.LOCATION_CODE_TAKEN:
            case ErrorCode.WAREHOUSE_HAS_INVENTORY:
            case ErrorCode.LOCATION_HAS_INVENTORY:
                return HttpStatus.CONFLICT;
            default:
                return HttpStatus.BAD_REQUEST;
        }
    }

    private fromPrisma(
        e: Prisma.PrismaClientKnownRequestError,
        traceId?: string,
    ): ErrorBody {
        if (e.code === 'P2002') {
            const target = (e.meta?.target as string[] | undefined)?.join(', ') ?? 'field';
            return {
                success: false,
                statusCode: HttpStatus.CONFLICT,
                message: `Unique constraint failed on: ${target}`,
                code: ErrorCode.CONFLICT,
                traceId,
            };
        }
        if (e.code === 'P2025') {
            return {
                success: false,
                statusCode: HttpStatus.NOT_FOUND,
                message: 'Resource not found',
                code: ErrorCode.NOT_FOUND,
                traceId,
            };
        }
        return {
            success: false,
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Database error',
            code: ErrorCode.INTERNAL_ERROR,
            traceId,
        };
    }

    private codeFromStatus(status: number): string {
        if (status === 401) return ErrorCode.UNAUTHORIZED;
        if (status === 403) return ErrorCode.FORBIDDEN;
        if (status === 404) return ErrorCode.NOT_FOUND;
        if (status === 409) return ErrorCode.CONFLICT;
        if (status === 429) return ErrorCode.RATE_LIMITED;
        if (status === 422) return ErrorCode.VALIDATION_ERROR;
        return ErrorCode.INTERNAL_ERROR;
    }
}