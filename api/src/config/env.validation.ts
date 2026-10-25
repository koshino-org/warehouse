// src/config/env.validation.ts
import { z } from 'zod';

export const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    APP_NAME: z.string().default('warehouse'),
    APP_URL: z.string().url(),
    API_URL: z.string().url(),

    DATABASE_URL: z.string().min(1),
    REDIS_URL: z.string().min(1),

    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_ACCESS_TTL: z.string().default('15m'),
    JWT_REFRESH_TTL: z.string().default('30d'),
    JWT_ISSUER: z.string().default('warehouse'),
    JWT_AUDIENCE: z.string().default('warehouse-app'),

    COOKIE_DOMAIN: z.string().default('localhost'),
    COOKIE_SECURE: z
        .string()
        .transform((v) => (v ?? 'false') === 'true'),

    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GOOGLE_CALLBACK_URL: z.string().url().optional(),
    GITHUB_CLIENT_ID: z.string().optional(),
    GITHUB_CLIENT_SECRET: z.string().optional(),
    GITHUB_CALLBACK_URL: z.string().url().optional(),

    ARGON2_MEMORY_COST: z.coerce.number().default(19456),
    ARGON2_TIME_COST: z.coerce.number().default(2),
    ARGON2_PARALLELISM: z.coerce.number().default(1),

    RATE_LIMIT_TTL: z.coerce.number().default(60),
    RATE_LIMIT_LIMIT: z.coerce.number().default(120),

    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

    SMTP_HOST: z.string(),
    SMTP_PORT: z.coerce.number(),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    SMTP_SECURE: z.string().transform((v) => (v ?? 'false') === 'true'),
    SMTP_FROM: z.string(),
});

export type Env = z.infer<typeof envSchema>;

export const validateEnv = (raw: Record<string, unknown>): Env => {
    const parsed = envSchema.safeParse(raw);
    if (!parsed.success) {
        const issues = parsed.error.issues
            .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
            .join('\n');
        throw new Error(`Invalid environment variables:\n${issues}`);
    }
    return parsed.data;
};