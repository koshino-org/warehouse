// src/core/shared/utils/unwrap.ts
import { isErr, type Result } from '../../application/result.js';
import { DomainError } from '../errors/domain.error.js';

/**
 * نتیجه‌ی Result را باز می‌کند. اگر خطا باشد DomainError پرتاب می‌شود
 * که توسط AllExceptionsFilter به response استاندارد تبدیل می‌شود.
 */
export function unwrap<T>(result: Result<T, DomainError>): T {
    if (isErr(result)) throw result.error;
    return result.value;
}