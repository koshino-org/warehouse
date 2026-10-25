import { Module } from '@nestjs/common';
import { AuthController } from './presentation/auth.controller.js';
import { RegisterUseCase } from './application/use-cases/register.use-case.js';
import { LoginUseCase } from './application/use-cases/login.use-case.js';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.use-case.js';
import { LogoutUseCase } from './application/use-cases/logout.use-case.js';
import { VerifyEmailUseCase } from './application/use-cases/verify-email.use-case.js';
import { ForgotPasswordUseCase } from './application/use-cases/forgot-password.use-case.js';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case.js';
import { OAuthCallbackUseCase } from './application/use-cases/oauth-callback.use-case.js';
import { TokenIssuerService } from './application/services/token-issuer.service.js';
import { OAuthStateService } from './infrastructure/oauth/oauth-state.service.js';
import { GoogleOAuthProvider } from './infrastructure/oauth/google-oauth.provider.js';
import { GithubOAuthProvider } from './infrastructure/oauth/github-oauth.provider.js';
import { OAUTH_PROVIDERS } from './domain/ports/oauth-provider.port.js';
import { RateLimitGuard } from '../../core/shared/guards/rate-limit.guard.js';
import { TenantModule } from '@modules/tenant/tenant.module.js';
import { UpdateProfileUseCase } from './application/use-cases/update-profile.use-case.js';
import { GetMeUseCase } from './application/use-cases/get-me.use-case.js';


@Module({
    imports: [TenantModule],
    controllers: [AuthController],
    providers: [
        // Use cases
        RegisterUseCase,
        LoginUseCase,
        RefreshTokenUseCase,
        LogoutUseCase,
        VerifyEmailUseCase,
        ForgotPasswordUseCase,
        ResetPasswordUseCase,
        OAuthCallbackUseCase,
        UpdateProfileUseCase,
        GetMeUseCase,

        // Application services
        TokenIssuerService,
        OAuthStateService,

        // OAuth providers
        GoogleOAuthProvider,
        GithubOAuthProvider,
        {
            provide: OAUTH_PROVIDERS,
            useFactory: (google: GoogleOAuthProvider, github: GithubOAuthProvider) => [
                google,
                github,
            ],
            inject: [GoogleOAuthProvider, GithubOAuthProvider],
        },

        // Guards
        RateLimitGuard,
    ],
})
export class AuthModule { }