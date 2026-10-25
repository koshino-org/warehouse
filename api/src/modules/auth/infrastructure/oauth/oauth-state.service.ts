// src/modules/auth/infrastructure/oauth/oauth-state.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { RedisService } from '../../../../core/infrastructure/redis/redis.service.js';

const STATE_TTL_SECONDS = 600; // 10 minutes

@Injectable()
export class OAuthStateService {
    constructor(@Inject(RedisService) private readonly redis: RedisService) { }

    async generate(): Promise<string> {
        const state = randomBytes(24).toString('hex');
        await this.redis.set(`oauth:state:${state}`, '1', STATE_TTL_SECONDS);
        return state;
    }

    /** true اگر state معتبر بود، false در غیر این صورت (one-time use). */
    async consume(state: string): Promise<boolean> {
        const exists = await this.redis.exists(`oauth:state:${state}`);
        if (!exists) return false;
        await this.redis.del(`oauth:state:${state}`);
        return true;
    }
}