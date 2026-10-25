// src/components/reports/stat-card.tsx
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
    icon: LucideIcon;
    label: string;
    value: string | number;
    hint?: string;
    tone?: 'default' | 'warning' | 'destructive' | 'success';
    href?: string;
}

const TONES = {
    default: {
        text: 'text-foreground',
        bg: 'bg-primary/10 text-primary',
    },
    warning: {
        text: 'text-yellow-600 dark:text-yellow-500',
        bg: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-500',
    },
    destructive: {
        text: 'text-destructive',
        bg: 'bg-destructive/10 text-destructive',
    },
    success: {
        text: 'text-green-600 dark:text-green-500',
        bg: 'bg-green-500/10 text-green-600 dark:text-green-500',
    },
} as const;

export function StatCard({
    icon: Icon,
    label,
    value,
    hint,
    tone = 'default',
}: StatCardProps) {
    const t = TONES[tone];
    return (
        <Card>
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-muted-foreground truncate">
                            {label}
                        </p>
                        <p className={cn('text-2xl font-bold mt-1.5', t.text)}>{value}</p>
                        {hint && (
                            <p className="text-xs text-muted-foreground mt-1">{hint}</p>
                        )}
                    </div>
                    <div className={cn('rounded-full p-2.5 shrink-0', t.bg)}>
                        <Icon className="h-5 w-5" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}