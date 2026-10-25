// src/components/dashboard/user-menu.tsx
'use client';

import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { LogOut, Settings, User as UserIcon } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authApi } from '@/lib/api/auth';
import { useRouter } from '@/i18n/navigation';

function getInitials(name: string | null, email: string): string {
    if (name) {
        return name
            .split(' ')
            .slice(0, 2)
            .map((p) => p.charAt(0))
            .join('')
            .toUpperCase();
    }
    return email.charAt(0).toUpperCase();
}

export function UserMenu() {
    const t = useTranslations('common');
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, clear } = useAuthStore();

    if (!user) return null;

    async function handleLogout() {
        try {
            await authApi.logout();
        } catch {
            // حتی اگر API خطا داد، از حساب خارج می‌شویم
        }
        clear();
        queryClient.clear();
        toast.success(t('loggedOut') ?? 'Logged out');
        router.replace('/login');
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon" className="rounded-full" />}
            >
                <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                        {getInitials(user.fullName, user.email)}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-1 font-normal">
                        <span className="text-sm font-medium">{user.fullName ?? '—'}</span>
                        <span className="text-xs text-muted-foreground" dir="ltr">
                            {user.email}
                        </span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => router.push('/settings/profile')}>
                        <UserIcon className="h-4 w-4 me-2" />
                        {t('profile')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/settings')}>
                        <Settings className="h-4 w-4 me-2" />
                        {t('settings')}
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-destructive focus:text-destructive"
                    >
                        <LogOut className="h-4 w-4 me-2" />
                        {t('logout')}
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}