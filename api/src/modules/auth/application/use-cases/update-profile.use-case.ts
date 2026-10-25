// src/modules/auth/application/use-cases/update-profile.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';

export interface UpdateProfileDto {
    fullName?: string | null;
    avatarUrl?: string | null;
}

@Injectable()
export class UpdateProfileUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
    ) { }

    async execute(userId: string, dto: UpdateProfileDto): Promise<Result<void>> {
        const user = await this.users.findById(userId);
        if (!user) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'User not found'));
        }
        await this.users.updateProfile(userId, dto);
        return Ok(undefined);
    }
}