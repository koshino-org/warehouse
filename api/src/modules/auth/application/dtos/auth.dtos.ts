// src/modules/auth/application/dtos/auth.dtos.ts
import { z } from 'zod';

const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a digit');

export const RegisterSchema = z.object({
    email: z.string().email().transform((v) => v.toLowerCase()),
    password: passwordSchema,
    fullName: z.string().min(2).max(120).optional(),
});
export type RegisterDto = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
    email: z.string().email().transform((v) => v.toLowerCase()),
    password: z.string().min(1),
});
export type LoginDto = z.infer<typeof LoginSchema>;

export const RefreshSchema = z.object({
    refreshToken: z.string().min(1).optional(), // در صورت نبود، از کوکی خوانده می‌شود
    activeTenantId: z.string().min(1).optional(),
}).default({});;
export type RefreshDto = z.infer<typeof RefreshSchema>;

export const ForgotPasswordSchema = z.object({
    email: z.string().email().transform((v) => v.toLowerCase()),
});
export type ForgotPasswordDto = z.infer<typeof ForgotPasswordSchema>;

export const ResetPasswordSchema = z.object({
    token: z.string().min(1),
    password: passwordSchema,
});
export type ResetPasswordDto = z.infer<typeof ResetPasswordSchema>;

export const VerifyEmailSchema = z.object({
    token: z.string().min(1),
});
export type VerifyEmailDto = z.infer<typeof VerifyEmailSchema>;

export const UpdateProfileSchema = z.object({
    fullName: z.string().min(2).max(120).nullable().optional(),
    avatarUrl: z.string().url().max(1000).nullable().optional(),
});
export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;