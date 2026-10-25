// src/app/[locale]/(dashboard)/settings/members/invite-dialog.tsx
'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { tenantsApi } from '@/lib/api/tenants';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

const ASSIGNABLE_ROLES = ['ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER'] as const;

interface InviteDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function InviteDialog({ open, onOpenChange }: InviteDialogProps) {
    const t = useTranslations('settings.invite');
    const tRoles = useTranslations('settings.members.roles');
    const translate = useErrorTranslator();
    const queryClient = useQueryClient();

    const [email, setEmail] = useState('');
    const [role, setRole] = useState<string>('OPERATOR');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setEmail('');
            setRole('OPERATOR');
        }
    }, [open]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!email) return;
        setSubmitting(true);
        try {
            await tenantsApi.invite(email, role);
            toast.success(t('sent', { email }));
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['invitations'] }),
                queryClient.invalidateQueries({ queryKey: ['members'] }),
            ]);
            onOpenChange(false);
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('title')}</DialogTitle>
                    <DialogDescription>{t('description')}</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="invite-email">{t('email')}</Label>
                        <Input
                            id="invite-email"
                            type="email"
                            dir="ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="invite-role">{t('role')}</Label>
                        <select
                            id="invite-role"
                            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            {ASSIGNABLE_ROLES.map((r) => (
                                <option key={r} value={r}>
                                    {tRoles(r)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={submitting}
                        >
                            {t('cancel')}
                        </Button>
                        <Button type="submit" disabled={submitting || !email}>
                            {submitting ? t('sending') : t('submit')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}