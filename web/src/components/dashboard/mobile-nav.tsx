// src/components/dashboard/mobile-nav.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { navSections } from './nav-config';

export function MobileNav() {
    const [open, setOpen] = useState(false);
    const t = useTranslations('nav');
    const tCommon = useTranslations('common');
    const pathname = usePathname();

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                render={<Button variant="ghost" size="icon" aria-label="Menu" />}
            >
                <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
                <SheetHeader className="border-b px-4 py-3">
                    <SheetTitle className="flex items-center gap-2">
                        <span className="grid h-7 w-7 place-content-center rounded-md bg-primary text-primary-foreground text-xs">
                            {tCommon('appName').charAt(0)}
                        </span>
                        {tCommon('appName')}
                    </SheetTitle>
                </SheetHeader>

                <nav className="overflow-y-auto px-3 py-4">
                    <ul className="space-y-6">
                        {navSections.map((section, idx) => (
                            <li key={idx}>
                                {section.titleKey && (
                                    <div className="mb-2 px-3 text-xs font-medium uppercase text-muted-foreground">
                                        {t(section.titleKey)}
                                    </div>
                                )}
                                <ul className="space-y-1">
                                    {section.items.map((item) => {
                                        const Icon = item.icon;
                                        const active =
                                            pathname === item.href || pathname.startsWith(item.href + '/');
                                        return (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    onClick={() => setOpen(false)}
                                                    className={cn(
                                                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium',
                                                        active
                                                            ? 'bg-accent text-accent-foreground'
                                                            : 'text-muted-foreground hover:bg-accent/60',
                                                    )}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                    {t(item.key)}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </nav>
            </SheetContent>
        </Sheet>
    );
}