// src/app/[locale]/(dashboard)/layout.tsx
'use client';

import { DashboardSidebar } from '@/components/dashboard/sidebar';
import { DashboardHeader } from '@/components/dashboard/header';
import { AuthGuard } from '@/components/auth-guard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-background">
            <DashboardSidebar />
            <div className="flex flex-1 flex-col min-w-0">
                <DashboardHeader />
                <main className="flex-1 p-4 md:p-6 lg:p-8">
                    {/* ✅ Layout همیشه رندر می‌شود، AuthGuard داخل آن تصمیم می‌گیرد */}
                    <AuthGuard>{children}</AuthGuard>
                </main>
            </div>
        </div>
    );
}