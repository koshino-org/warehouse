// src/components/dashboard/sidebar.tsx
'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { navSections } from './nav-config';
import { useAuthStore } from '@/lib/stores/auth-store';

export function DashboardSidebar() {
    const t = useTranslations('nav');
    const tCommon = useTranslations('common');
    const pathname = usePathname();
    const role = useAuthStore((s) => s.activeTenant?.role);

    return (
        <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 border-e bg-sidebar text-sidebar-foreground">
            {/* Brand */}
            <div className="flex h-16 items-center border-b px-6">
                <Link href="/dashboard" className="flex items-center gap-2 font-bold">
                    <span className="grid h-8 w-8 place-content-center rounded-lg bg-primary text-primary-foreground">
                        {tCommon('appName').charAt(0)}
                    </span>
                    <span>{tCommon('appName')}</span>
                </Link>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-6">
                    {navSections.map((section, idx) => (
                        <li key={idx}>
                            {section.titleKey && (
                                <div className="mb-2 px-3 text-xs font-medium uppercase text-muted-foreground tracking-wider">
                                    {t(section.titleKey)}
                                </div>
                            )}
                            <ul className="space-y-1">
                                {section.items.map((item) => {
                                    if (item.roles && role && !item.roles.includes(role)) return null;
                                    const Icon = item.icon;
                                    const active =
                                        pathname === item.href || pathname.startsWith(item.href + '/');
                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={item.href}
                                                className={cn(
                                                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                                    active
                                                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                                        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                                                )}
                                            >
                                                <Icon className="h-4 w-4 shrink-0" />
                                                <span>{t(item.key)}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Footer (اختیاری) */}
            <div className="border-t p-3 text-xs text-muted-foreground">
                v0.1.0
            </div>
        </aside>
    );
}