// src/modules/unit/application/dtos/unit.dtos.ts
import { z } from 'zod';

export const CreateUnitSchema = z.object({
    name: z.string().min(1).max(50),
    symbol: z
        .string()
        .min(1)
        .max(20)
        .regex(/^[A-Za-z0-9._-]+$/, 'Symbol must be alphanumeric with . _ -'),
});
export type CreateUnitDto = z.infer<typeof CreateUnitSchema>;

export const UpdateUnitSchema = z.object({
    name: z.string().min(1).max(50).optional(),
    symbol: z
        .string()
        .min(1)
        .max(20)
        .regex(/^[A-Za-z0-9._-]+$/)
        .optional(),
});
export type UpdateUnitDto = z.infer<typeof UpdateUnitSchema>;