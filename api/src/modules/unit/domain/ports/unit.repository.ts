// src/modules/unit/domain/ports/unit.repository.ts
import type { Unit } from '../../../../generated/prisma/client.js';

export interface CreateUnitInput {
    name: string;
    symbol: string;
}

export interface UpdateUnitInput {
    name?: string;
    symbol?: string;
}

export interface UnitRepositoryPort {
    findById(id: string): Promise<Unit | null>;
    findBySymbol(symbol: string): Promise<Unit | null>;
    create(input: CreateUnitInput): Promise<Unit>;
    update(id: string, input: UpdateUnitInput): Promise<Unit>;
    delete(id: string): Promise<void>;
    list(): Promise<Unit[]>;
    countProducts(unitId: string): Promise<number>;
}

export const UNIT_REPOSITORY = Symbol('UNIT_REPOSITORY');