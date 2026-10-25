// src/modules/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { Public } from '../../core/shared/decorators/public.decorator.js';

@Controller('health')
export class HealthController {
    @Public()
    @Get()
    check() {
        return { status: 'ok', ts: new Date().toISOString() };
    }
}