// src/config/configuration.ts
import { Env } from './env.validation.js';

export interface AppConfig {
    app: { name: string; url: string; apiUrl: string; env: string; port: number };
    db: { url: string };
    redis: { url: string };
    jwt: {
        accessSecret: string;
        refreshSecret: string;
        accessTtl: string;
        refreshTtl: string;
        issuer: string;
        audience: string;
    };
    cookie: { domain: string; secure: boolean };
    oauth: {
        google?: { clientId: string; clientSecret: string; callbackUrl: string };
        github?: { clientId: string; clientSecret: string; callbackUrl: string };
    };
    argon: { memoryCost: number; timeCost: number; parallelism: number };
    rateLimit: { ttl: number; limit: number };
    logLevel: string;
    mail: {
        host: string; port: number; user: string | null; pass: string | null; secure: boolean; from: string
    }
}

export const configuration = (): AppConfig => {
    const env = process.env as unknown as Env;
    return {
        app: {
            name: env.APP_NAME,
            url: env.APP_URL,
            apiUrl: env.API_URL,
            env: env.NODE_ENV,
            port: env.PORT,
        },
        db: { url: env.DATABASE_URL },
        redis: { url: env.REDIS_URL },
        jwt: {
            accessSecret: env.JWT_ACCESS_SECRET,
            refreshSecret: env.JWT_REFRESH_SECRET,
            accessTtl: env.JWT_ACCESS_TTL,
            refreshTtl: env.JWT_REFRESH_TTL,
            issuer: env.JWT_ISSUER,
            audience: env.JWT_AUDIENCE,
        },
        cookie: { domain: env.COOKIE_DOMAIN, secure: env.COOKIE_SECURE },
        oauth: {
            google:
                env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_CALLBACK_URL
                    ? {
                        clientId: env.GOOGLE_CLIENT_ID,
                        clientSecret: env.GOOGLE_CLIENT_SECRET,
                        callbackUrl: env.GOOGLE_CALLBACK_URL,
                    }
                    : undefined,
            github:
                env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && env.GITHUB_CALLBACK_URL
                    ? {
                        clientId: env.GITHUB_CLIENT_ID,
                        clientSecret: env.GITHUB_CLIENT_SECRET,
                        callbackUrl: env.GITHUB_CALLBACK_URL,
                    }
                    : undefined,
        },
        argon: {
            memoryCost: env.ARGON2_MEMORY_COST,
            timeCost: env.ARGON2_TIME_COST,
            parallelism: env.ARGON2_PARALLELISM,
        },
        rateLimit: { ttl: env.RATE_LIMIT_TTL, limit: env.RATE_LIMIT_LIMIT },
        logLevel: env.LOG_LEVEL,
        mail: {
            host: env.SMTP_HOST,
            port: env.SMTP_PORT,
            user: env.SMTP_USER ?? null,
            pass: env.SMTP_PASS ?? null,
            secure: env.SMTP_SECURE,
            from: env.SMTP_FROM,
        },
    };
};