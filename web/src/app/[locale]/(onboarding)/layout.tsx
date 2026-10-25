// src/app/[locale]/(onboarding)/layout.tsx
'use client';

import { AuthGuard } from '@/components/auth-guard';

export default function OnboardingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen">
            <AuthGuard requireTenant={false}>{children}</AuthGuard>
        </div>
    );
}