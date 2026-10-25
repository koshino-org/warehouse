// src/modules/auth/infrastructure/argon2-password-hasher.ts
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import type { PasswordHasherPort } from '../domain/ports/password-hasher.port.js';

@Injectable()
export class Argon2PasswordHasher implements PasswordHasherPort {
    private readonly memoryCost: number;
    private readonly timeCost: number;
    private readonly parallelism: number;

    constructor(@Inject(ConfigService) config: ConfigService) {
        this.memoryCost = config.get<number>('ARGON2_MEMORY_COST') ?? 19456;
        this.timeCost = config.get<number>('ARGON2_TIME_COST') ?? 2;
        this.parallelism = config.get<number>('ARGON2_PARALLELISM') ?? 1;
    }

    async hash(plain: string): Promise<string> {
        const result: unknown = await argon2.hash(plain, {
            type: argon2.argon2id,
            memoryCost: this.memoryCost,
            timeCost: this.timeCost,
            parallelism: this.parallelism,
            raw: false,
        });

        // در نسخه‌های مختلف argon2، خروجی ممکن است string یا Buffer باشد
        if (typeof result === 'string') return result;
        if (Buffer.isBuffer(result)) return result.toString('utf8');
        return String(result);
    }

    verify(hash: string, plain: string): Promise<boolean> {
        return argon2.verify(hash, plain);
    }
}