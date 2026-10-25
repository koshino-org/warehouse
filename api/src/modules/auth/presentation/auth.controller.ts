// src/modules/auth/presentation/auth.controller.ts
import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Param,
    Patch,
    Post,
    Query,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { Public } from '../../../core/shared/decorators/public.decorator.js';
import { CurrentUser } from '../../../core/shared/decorators/current-user.decorator.js';
import { ZodValidationPipe } from '../../../core/shared/pipes/zod-validation.pipe.js';
import { unwrap } from '../../../core/shared/utils/unwrap.js';
import { RateLimitGuard } from '../../../core/shared/guards/rate-limit.guard.js';
import { RateLimit } from '../../../core/shared/decorators/rate-limit.decorator.js';
import {
    ForgotPasswordSchema,
    LoginSchema,
    RefreshSchema,
    RegisterSchema,
    ResetPasswordSchema,
    UpdateProfileSchema,
    VerifyEmailSchema,
    type ForgotPasswordDto,
    type LoginDto,
    type RefreshDto,
    type RegisterDto,
    type ResetPasswordDto,
    type VerifyEmailDto,
    type UpdateProfileDto,
} from '../application/dtos/auth.dtos.js';
import { RegisterUseCase } from '../application/use-cases/register.use-case.js';
import { LoginUseCase } from '../application/use-cases/login.use-case.js';
import { RefreshTokenUseCase } from '../application/use-cases/refresh-token.use-case.js';
import { LogoutUseCase } from '../application/use-cases/logout.use-case.js';
import { VerifyEmailUseCase } from '../application/use-cases/verify-email.use-case.js';
import { ForgotPasswordUseCase } from '../application/use-cases/forgot-password.use-case.js';
import { ResetPasswordUseCase } from '../application/use-cases/reset-password.use-case.js';
import type { AccessTokenPayload } from '../domain/ports/token.service.js';
import { OAuthStateService } from '../infrastructure/oauth/oauth-state.service.js';
import { OAuthCallbackUseCase } from '../application/use-cases/oauth-callback.use-case.js';
import { OAUTH_PROVIDERS, OAuthProviderName, OAuthProviderPort } from '../domain/ports/oauth-provider.port.js';
import { DomainError } from '@core/shared/errors/domain.error.js';
import { ErrorCode } from '@core/shared/errors/error-codes.js';
import { UpdateProfileUseCase } from '../application/use-cases/update-profile.use-case.js';
import { GetMeUseCase } from '../application/use-cases/get-me.use-case.js';

const REFRESH_COOKIE = 'warehouse_rt';

@Controller('auth')
export class AuthController {
    constructor(
        @Inject(RegisterUseCase) private readonly register: RegisterUseCase,
        @Inject(LoginUseCase) private readonly login: LoginUseCase,
        @Inject(RefreshTokenUseCase) private readonly refresh: RefreshTokenUseCase,
        @Inject(LogoutUseCase) private readonly logout: LogoutUseCase,
        @Inject(VerifyEmailUseCase) private readonly verifyEmail: VerifyEmailUseCase,
        @Inject(ForgotPasswordUseCase) private readonly forgotPassword: ForgotPasswordUseCase,
        @Inject(ResetPasswordUseCase) private readonly resetPassword: ResetPasswordUseCase,
        @Inject(ConfigService) private readonly config: ConfigService,
        @Inject(OAuthStateService) private readonly oauthState: OAuthStateService,
        @Inject(OAuthCallbackUseCase) private readonly oauthCallback: OAuthCallbackUseCase,
        @Inject(UpdateProfileUseCase) private readonly updateProfile: UpdateProfileUseCase,
        @Inject(GetMeUseCase) private readonly getMe: GetMeUseCase,
        @Inject(OAUTH_PROVIDERS) private readonly oauthProviders: OAuthProviderPort[],
    ) { }

    @Public()
    @Post('register')
    @RateLimit({ limit: 5, ttl: 60 })
    @UseGuards(RateLimitGuard)
    async registerHandler(
        @Body(new ZodValidationPipe(RegisterSchema)) dto: RegisterDto,
    ) {
        return unwrap(await this.register.execute(dto));
    }

    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @RateLimit({ limit: 10, ttl: 60 })
    @UseGuards(RateLimitGuard)
    async loginHandler(
        @Body(new ZodValidationPipe(LoginSchema)) dto: LoginDto,
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const result = unwrap(
            await this.login.execute(dto, {
                ip: req.ip,
                userAgent: req.headers['user-agent'],
            }),
        );

        this.setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

        return {
            accessToken: result.accessToken,
            user: result.user,
        };
    }

    @Public()
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refreshHandler(
        @Body(new ZodValidationPipe(RefreshSchema)) dto: RefreshDto,
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const raw = dto.refreshToken ?? (req.cookies?.[REFRESH_COOKIE] as string | undefined);
        const result = unwrap(
            await this.refresh.execute(raw ?? '', dto.activeTenantId),
        );

        this.setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

        return { accessToken: result.accessToken };
    }

    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    async logoutHandler(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
        @CurrentUser() user: AccessTokenPayload,
    ) {
        const raw = req.cookies?.[REFRESH_COOKIE] as string | undefined;
        await this.logout.execute(raw, user.sid);
        this.clearRefreshCookie(res);
    }

    @Public()
    @Post('verify-email')
    @HttpCode(HttpStatus.NO_CONTENT)
    async verifyEmailHandler(
        @Body(new ZodValidationPipe(VerifyEmailSchema)) dto: VerifyEmailDto,
    ) {
        unwrap(await this.verifyEmail.execute(dto.token));
    }

    @Public()
    @Post('forgot-password')
    @HttpCode(HttpStatus.NO_CONTENT)
    @RateLimit({ limit: 3, ttl: 300 })
    @UseGuards(RateLimitGuard)
    async forgotPasswordHandler(
        @Body(new ZodValidationPipe(ForgotPasswordSchema)) dto: ForgotPasswordDto,
    ) {
        unwrap(await this.forgotPassword.execute(dto.email));
    }

    @Public()
    @Post('reset-password')
    @HttpCode(HttpStatus.NO_CONTENT)
    @RateLimit({ limit: 5, ttl: 300 })
    @UseGuards(RateLimitGuard)
    async resetPasswordHandler(
        @Body(new ZodValidationPipe(ResetPasswordSchema)) dto: ResetPasswordDto,
    ) {
        unwrap(await this.resetPassword.execute(dto.token, dto.password));
    }

    @Get('me')
    async me(@CurrentUser() user: AccessTokenPayload) {
        return unwrap(await this.getMe.execute(user.sub));
    }

    @Patch('me')
    @HttpCode(HttpStatus.NO_CONTENT)
    async updateMe(
        @CurrentUser() user: AccessTokenPayload,
        @Body(new ZodValidationPipe(UpdateProfileSchema)) dto: UpdateProfileDto,
    ) {
        unwrap(await this.updateProfile.execute(user.sub, dto));
    }

    @Public()
    @Get('oauth/:provider')
    oauthStart(
        @Param('provider') provider: string,
        @Res() res: Response,
    ): void {
        const p = this.resolveProvider(provider);
        void this.oauthState.generate().then((state) => {
            res.redirect(p.getAuthorizeUrl(state));
        });
    }

    @Public()
    @Get('oauth/:provider/callback')
    async oauthCallbackHandler(
        @Param('provider') provider: string,
        @Query('code') code: string | undefined,
        @Query('state') state: string | undefined,
        @Query('error') error: string | undefined,
        @Req() req: Request,
        @Res() res: Response,
    ): Promise<void> {
        const appUrl = this.config.getOrThrow<string>('APP_URL');

        if (error) {
            res.redirect(`${appUrl}/auth/callback?error=oauth_denied`);
            return;
        }

        if (!code || !state) {
            res.redirect(`${appUrl}/auth/callback?error=oauth_invalid`);
            return;
        }

        const validState = await this.oauthState.consume(state);
        if (!validState) {
            res.redirect(`${appUrl}/auth/callback?error=oauth_state_invalid`);
            return;
        }

        try {
            const p = this.resolveProvider(provider);
            const info = await p.exchangeCode(code);
            const result = unwrap(
                await this.oauthCallback.execute(info, {
                    ip: req.ip,
                    userAgent: req.headers['user-agent'],
                }),
            );

            this.setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);
            const onboardQuery = result.isNewUser ? '&new=1' : '';
            res.redirect(`${appUrl}/auth/callback?success=1${onboardQuery}`);
        } catch (err) {
            const code =
                err instanceof DomainError ? err.code.toLowerCase() : 'oauth_failed';
            res.redirect(`${appUrl}/auth/callback?error=${code}`);
        }
    }

    private resolveProvider(name: string): OAuthProviderPort {
        const upper = name.toUpperCase() as OAuthProviderName;
        const p = this.oauthProviders.find((x) => x.name === upper);
        if (!p) {
            throw new DomainError(ErrorCode.VALIDATION_ERROR, `Unknown OAuth provider: ${name}`);
        }
        return p;
    }

    private setRefreshCookie(res: Response, token: string, expires: Date): void {
        res.cookie(REFRESH_COOKIE, token, {
            httpOnly: true,
            secure: this.config.get<boolean>('COOKIE_SECURE') ?? false,
            sameSite: 'lax',
            domain: this.config.get<string>('COOKIE_DOMAIN'),
            expires,
            path: '/',
        });
    }

    private clearRefreshCookie(res: Response): void {
        res.clearCookie(REFRESH_COOKIE, { path: '/' });
    }
}