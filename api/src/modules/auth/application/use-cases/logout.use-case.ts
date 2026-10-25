// src/modules/auth/application/use-cases/logout.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    SESSION_REPOSITORY,
    type SessionRepositoryPort,
} from '../../domain/ports/session.repository.js';
import { SessionValidatorService } from '../services/session-validator.service.js';

@Injectable()
export class LogoutUseCase {
    constructor(
        @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepositoryPort,
        @Inject(SessionValidatorService) private readonly sessionValidator: SessionValidatorService,
    ) { }

    async execute(rawRefreshToken?: string, sessionId?: string): Promise<Result<void>> {
        let targetSessionId = sessionId;

        if (rawRefreshToken) {
            const hash = createHash('sha256').update(rawRefreshToken).digest('hex');
            const session = await this.sessions.findByRefreshHash(hash);
            if (session) targetSessionId = session.id;
        }

        if (targetSessionId) {
            await this.sessions.revoke(targetSessionId);              // DB
            await this.sessionValidator.invalidate(targetSessionId);   // Redis
        }

        return Ok(undefined);
    }
}