import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';

export interface MeResult {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
    emailVerifiedAt: Date | null;
}

@Injectable()
export class GetMeUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
    ) { }

    async execute(userId: string): Promise<Result<MeResult>> {
        const user = await this.users.findById(userId);
        if (!user) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'User not found'));
        }
        return Ok({
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            avatarUrl: user.avatarUrl,
            emailVerifiedAt: user.emailVerifiedAt,
        });
    }
}