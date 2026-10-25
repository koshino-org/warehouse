// src/components/theme-toggle.tsx
'use client';

import * as React from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const t = useTranslations('common');
    const [mounted, setMounted] = React.useState(false);

    // جلوگیری از hydration mismatch
    React.useEffect(() => setMounted(true), []);

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" aria-label={t('theme')} disabled>
                <Sun className="h-4 w-4" />
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon" aria-label={t('theme')} />}
            >
                {theme === 'dark' ? (
                    <Moon className="h-4 w-4" />
                ) : theme === 'light' ? (
                    <Sun className="h-4 w-4" />
                ) : (
                    <Monitor className="h-4 w-4" />
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem
                    onClick={() => setTheme('light')}
                    className={theme === 'light' ? 'font-bold' : ''}
                >
                    <Sun className="h-4 w-4 me-2" />
                    {t('light')}
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => setTheme('dark')}
                    className={theme === 'dark' ? 'font-bold' : ''}
                >
                    <Moon className="h-4 w-4 me-2" />
                    {t('dark')}
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => setTheme('system')}
                    className={theme === 'system' ? 'font-bold' : ''}
                >
                    <Monitor className="h-4 w-4 me-2" />
                    {t('system')}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}