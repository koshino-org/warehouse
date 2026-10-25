// src/components/dashboard/header.tsx
'use client';

import { MobileNav } from './mobile-nav';
import { TenantSwitcher } from './tenant-switcher';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserMenu } from './user-menu';
import { Separator } from '@/components/ui/separator';

export function DashboardHeader() {
    return (
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 backdrop-blur px-4 md:px-6">
            {/* Mobile: hamburger + brand */}
            <div className="md:hidden">
                <MobileNav />
            </div>

            {/* Tenant switcher */}
            <TenantSwitcher />

            <div className="flex-1" />

            {/* Actions */}
            <div className="flex items-center gap-1">
                <LanguageSwitcher />
                <ThemeToggle />
                <Separator orientation="vertical" className="mx-1 h-6" />
                <UserMenu />
            </div>
        </header>
    );
}