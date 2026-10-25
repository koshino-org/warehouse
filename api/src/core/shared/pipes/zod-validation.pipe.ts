// src/core/shared/pipes/zod-validation.pipe.ts
import { Injectable, type PipeTransform } from '@nestjs/common';
import * as z from 'zod';

@Injectable()
export class ZodValidationPipe<TOutput> implements PipeTransform<unknown, TOutput> {
    constructor(private readonly schema: z.ZodType<TOutput>) { }

    transform(value: unknown): TOutput {
        return this.schema.parse(value);
    }
}