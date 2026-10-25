// src/components/dashboard/nav-config.ts
import {
    LayoutDashboard,
    Package,
    Boxes,
    Warehouse,
    FolderTree,
    Ruler,
    BarChart3,
    Settings,
    ArrowLeftRight,
    type LucideIcon,
} from 'lucide-react';

export interface NavItem {
    key: string;          // translation key under "nav"
    href: string;
    icon: LucideIcon;
    roles?: string[];     // optional role restriction
}

export interface NavSection {
    titleKey?: string;
    items: NavItem[];
}

export const navSections: NavSection[] = [
    {
        items: [
            { key: 'dashboard', href: '/dashboard', icon: LayoutDashboard },
        ],
    },
    {
        titleKey: 'inventory',
        items: [
            { key: 'products', href: '/products', icon: Package },
            { key: 'inventory', href: '/inventory', icon: Boxes },
            { key: 'movements', href: '/movements', icon: ArrowLeftRight },
        ],
    },
    {
        titleKey: 'warehouses',
        items: [
            { key: 'warehouses', href: '/warehouses', icon: Warehouse },
            { key: 'categories', href: '/categories', icon: FolderTree },
            { key: 'units', href: '/units', icon: Ruler },
        ],
    },
    {
        items: [
            { key: 'reports', href: '/reports', icon: BarChart3 },
            { key: 'settings', href: '/settings', icon: Settings },
        ],
    },
];