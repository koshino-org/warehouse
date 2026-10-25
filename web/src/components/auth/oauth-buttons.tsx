// src/components/auth/oauth-buttons.tsx
'use client';

import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function OAuthButtons() {
    const t = useTranslations('auth');

    if (!API_URL) return null;

    return (
        <div className="space-y-3">
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs">
                    <span className="bg-background px-3 text-muted-foreground">
                        {t('orContinueWith')}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        window.location.href = `${API_URL}/auth/oauth/google`;
                    }}
                >
                    Google
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        window.location.href = `${API_URL}/auth/oauth/github`;
                    }}
                >
                    GitHub
                </Button>
            </div>
        </div>
    );
}