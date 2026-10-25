// src/lib/constants/inventory.ts
export const STOCK_IN_REASONS = [
    'PURCHASE',
    'RETURN',
    'FOUND',
    'RECOUNT',
    'MANUAL',
] as const;

export const STOCK_OUT_REASONS = [
    'SALE',
    'RETURN',
    'DAMAGE',
    'LOSS',
    'RECOUNT',
    'MANUAL',
] as const;

export const ALL_REASONS = [
    'PURCHASE',
    'SALE',
    'RETURN',
    'DAMAGE',
    'LOSS',
    'FOUND',
    'RECOUNT',
    'TRANSFER',
    'MANUAL',
] as const;

export const MOVEMENT_TYPES = ['IN', 'OUT', 'TRANSFER', 'ADJUSTMENT'] as const;

export type StockInReason = (typeof STOCK_IN_REASONS)[number];
export type StockOutReason = (typeof STOCK_OUT_REASONS)[number];
export type AllReason = (typeof ALL_REASONS)[number];
export type MovementType = (typeof MOVEMENT_TYPES)[number];