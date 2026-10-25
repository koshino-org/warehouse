// src/app/[locale]/(dashboard)/settings/layout.tsx
'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { cn } from '@/lib/utils';
import { User, Building2, Users, Mail } from 'lucide-react';

const TABS = [
    { key: 'profile', href: '/settings/profile', icon: User },
    { key: 'organization', href: '/settings/organization', icon: Building2 },
    { key: 'members', href: '/settings/members', icon: Users },
    { key: 'invitations', href: '/settings/invitations', icon: Mail },
] as const;

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const t = useTranslations('settings');
    const pathname = usePathname();

    return (
        <div className="space-y-6">
            <PageHeader title={t('title')} description={t('description')} />

            <div className="flex flex-col gap-6 lg:flex-row">
                <nav className="lg:w-56 shrink-0">
                    <ul className="flex flex-wrap gap-1 lg:flex-col lg:gap-1 border-b lg:border-b-0 lg:border-e pb-3 lg:pb-0 lg:pe-3">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const active =
                                pathname === tab.href || pathname.startsWith(tab.href + '/');
                            return (
                                <li key={tab.href}>
                                    <Link
                                        href={tab.href}
                                        className={cn(
                                            'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition',
                                            active
                                                ? 'bg-accent text-accent-foreground'
                                                : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {t(`tabs.${tab.key}`)}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="flex-1 min-w-0">{children}</div>
            </div>
        </div>
    );
}