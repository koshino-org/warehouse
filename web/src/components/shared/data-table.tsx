// src/components/shared/data-table.tsx
'use client';

import { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from './empty-state';
import { LucideIcon } from 'lucide-react';

export interface Column<T> {
    key: string;
    header: string;
    render: (row: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    rowKey: (row: T) => string;
    loading?: boolean;
    empty?: {
        icon: LucideIcon;
        title: string;
        description?: string;
        action?: ReactNode;
    };
    meta?: { page: number; limit: number; total: number; totalPages: number };
    onPageChange?: (page: number) => void;
}

export function DataTable<T>({
    columns,
    data,
    rowKey,
    loading,
    empty,
    meta,
    onPageChange,
}: DataTableProps<T>) {
    if (loading) {
        return (
            <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                ))}
            </div>
        );
    }

    if (data.length === 0 && empty) {
        return (
            <EmptyState
                icon={empty.icon}
                title={empty.title}
                description={empty.description}
                action={empty.action}
            />
        );
    }

    return (
        <div className="space-y-3">
            <div className="rounded-lg border overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                        <tr>
                            {columns.map((c) => (
                                <th
                                    key={c.key}
                                    className={`h-10 px-4 text-start font-medium text-muted-foreground ${c.className ?? ''}`}
                                >
                                    {c.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row) => (
                            <tr key={rowKey(row)} className="border-t hover:bg-muted/30 transition">
                                {columns.map((c) => (
                                    <td key={c.key} className={`px-4 py-3 ${c.className ?? ''}`}>
                                        {c.render(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {meta && meta.totalPages > 1 && onPageChange && (
                <div className="flex items-center justify-between text-sm">
                    <div className="text-muted-foreground">
                        صفحه {meta.page} از {meta.totalPages} — مجموع {meta.total}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={meta.page <= 1}
                            onClick={() => onPageChange(meta.page - 1)}
                        >
                            <ChevronRight className="h-4 w-4" />
                            قبلی
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={meta.page >= meta.totalPages}
                            onClick={() => onPageChange(meta.page + 1)}
                        >
                            بعدی
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}