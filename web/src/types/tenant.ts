// src/types/tenant.ts
export interface MemberItem {
    id: string;
    userId: string;
    email: string;
    fullName: string | null;
    role: 'OWNER' | 'ADMIN' | 'MANAGER' | 'OPERATOR' | 'VIEWER';
    joinedAt: string;
}

export interface InvitationItem {
    id: string;
    email: string;
    role: string;
    status: string;
    expiresAt: string;
    createdAt: string;
}