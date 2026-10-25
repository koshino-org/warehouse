import { Global, Module } from '@nestjs/common';
import { SessionValidatorService } from './application/services/session-validator.service.js';
import { JoseTokenService } from './infrastructure/jose-token.service.js';
import { PrismaSessionRepository } from './infrastructure/prisma-session.repository.js';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.js';
import { TOKEN_SERVICE } from './domain/ports/token.service.js';
import { SESSION_REPOSITORY } from './domain/ports/session.repository.js';
import { USER_REPOSITORY } from './domain/ports/user.repository.js';
import { PASSWORD_HASHER } from './domain/ports/password-hasher.port.js';


@Global()
@Module({
    providers: [
        SessionValidatorService,
        { provide: TOKEN_SERVICE, useClass: JoseTokenService },
        { provide: SESSION_REPOSITORY, useClass: PrismaSessionRepository },
        { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
        { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
    ],
    exports: [
        SessionValidatorService,
        TOKEN_SERVICE,
        SESSION_REPOSITORY,
        USER_REPOSITORY,
        PASSWORD_HASHER,
    ],
})
export class AuthCoreModule { }