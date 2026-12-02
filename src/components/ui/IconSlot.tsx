import React from 'react';
import {
  ArrowLeftRight,
  Banknote,
  Briefcase,
  CalendarClock,
  Car,
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clapperboard,
  CloudOff,
  Coins,
  Download,
  Ellipsis,
  FileQuestion,
  GraduationCap,
  HandCoins,
  HeartPulse,
  House,
  Info,
  LayoutDashboard,
  LineChart,
  LucideIcon,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  PieChart,
  Plus,
  Printer,
  Receipt,
  Search,
  SearchX,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  Tag,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  UtensilsCrossed,
  Vault,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';

export type IconSlotTone = 'inherit' | 'neutral' | 'primary' | 'income' | 'expense' | 'warning';

export interface IconSlotProps {
  name: string;
  size?: 20 | 24 | 36 | 48;
  strokeWidth?: 1.5 | 1.75;
  tone?: IconSlotTone;
  className?: string;
}

const TONE_TEXT_CLASSES: Record<IconSlotTone, string> = {
  inherit: '',
  neutral: 'text-text-secondary',
  primary: 'text-primary',
  income: 'text-income-text',
  expense: 'text-expense-text',
  warning: 'text-warning-text',
};

/**
 * Central mapping for category icons (by category ID or Arabic/English keyword).
 * Edit this object in one place to customize category icons.
 */
export const categoryIcons: Record<string, LucideIcon> = {
  // Existing default & seed category IDs
  cat_food: UtensilsCrossed,
  cat_transport: Car,
  cat_bills: Receipt,
  cat_health: HeartPulse,
  cat_entertainment: Clapperboard,
  cat_other: Tag,
  cat_salary: Banknote,
  cat_freelance: Briefcase,

  // Name-based mappings (Arabic & English)
  طعام: UtensilsCrossed,
  غذاء: UtensilsCrossed,
  مطاعم: UtensilsCrossed,
  food: UtensilsCrossed,

  مواصلات: Car,
  نقل: Car,
  سيارة: Car,
  وقود: Car,
  transport: Car,

  سكن: House,
  إيجار: House,
  منزل: House,
  housing: House,
  rent: House,

  فواتير: Receipt,
  خدمات: Receipt,
  كهرباء: Receipt,
  مياه: Receipt,
  إنترنت: Receipt,
  bills: Receipt,
  utilities: Receipt,

  صحة: HeartPulse,
  طبي: HeartPulse,
  علاج: HeartPulse,
  health: HeartPulse,

  تعليم: GraduationCap,
  دراسة: GraduationCap,
  كتب: GraduationCap,
  education: GraduationCap,

  ترفيه: Clapperboard,
  سفر: Clapperboard,
  entertainment: Clapperboard,

  تسوق: ShoppingBag,
  مشتريات: ShoppingBag,
  ملابس: ShoppingBag,
  shopping: ShoppingBag,

  ادخار: Vault,
  توفير: Vault,
  savings: Vault,

  راتب: Banknote,
  دخل: Banknote,
  salary: Banknote,

  'عمل حر': Briefcase,
  freelance: Briefcase,

  أخرى: Tag,
  other: Tag,
  'category-default': Tag,
};

/**
 * Central slot-name-to-Lucide icon mapping.
 * Swap or update any icon globally from this single file.
 */
const ICON_SLOTS: Record<string, LucideIcon> = {
  // Navigation
  'nav-dashboard': LayoutDashboard,
  'nav-transactions': ArrowLeftRight,
  'nav-expenses': ArrowLeftRight,
  'nav-recurring': CalendarClock,
  'nav-installments': CalendarClock,
  'nav-subscriptions': Receipt,
  'nav-income': HandCoins,
  'nav-savings': Vault,
  'nav-goals': Vault,
  'nav-budget': Wallet,
  'nav-categories': Tag,
  'nav-reports': ChartColumn,
  'nav-settings': Settings,

  // Shell & controls
  'sidebar-collapse': PanelRightClose,
  'sidebar-expand': PanelRightOpen,
  'menu-more': Ellipsis,
  'theme-light': Sun,
  'theme-dark': Moon,
  'chevron-prev': ChevronRight,
  'chevron-next': ChevronLeft,
  close: X,

  // Actions
  'action-add': Plus,
  'action-edit': Pencil,
  'action-delete': Trash2,
  'action-search': Search,
  'action-filter': SlidersHorizontal,
  'action-export': Download,
  'action-print': Printer,

  // Stat cards & items
  'card-balance': Wallet,
  'card-saved': Vault,
  'card-income': TrendingUp,
  'card-expenses': TrendingDown,
  'card-remaining': Coins,
  'goal-default': Target,
  'goal-complete': CircleCheck,
  'commitment-default': CalendarClock,
  'income-default': Banknote,

  // Charts
  'chart-pie': PieChart,
  'chart-bar': ChartColumn,
  'chart-line': LineChart,

  // Toasts & connectivity
  'toast-success': CircleCheck,
  'toast-error': CircleX,
  'toast-warning': TriangleAlert,
  'toast-info': Info,
  offline: WifiOff,

  // Empty & error states
  'empty-transactions': ArrowLeftRight,
  'empty-budget': Wallet,
  'empty-goals': Target,
  'empty-recurring': CalendarClock,
  'empty-income': HandCoins,
  'empty-reports': ChartColumn,
  'empty-no-results': SearchX,
  'error-load': CloudOff,
  'error-not-found': FileQuestion,
  'confirm-delete': Trash2,
};

export function getCategoryIconSlotName(category: { id: string; name: string }): string {
  if (categoryIcons[category.id]) {
    return `category:${category.id}`;
  }
  const normalized = category.name.trim().toLowerCase();
  if (categoryIcons[normalized]) {
    return `category:${normalized}`;
  }
  for (const [keyword, _icon] of Object.entries(categoryIcons)) {
    if (keyword.startsWith('cat_') || keyword === 'category-default') continue;
    if (normalized.includes(keyword)) {
      return `category:${keyword}`;
    }
  }
  return 'category:category-default';
}

function resolveIcon(name: string): LucideIcon {
  if (name.startsWith('category:')) {
    const key = name.slice('category:'.length);
    return categoryIcons[key] ?? categoryIcons['category-default'] ?? Tag;
  }
  if (categoryIcons[name]) {
    return categoryIcons[name];
  }
  return ICON_SLOTS[name] ?? Tag;
}

const SOCIAL_BRAND_PATHS: Record<string, string> = {
  'social-tiktok':
    'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  'social-instagram':
    'M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z',
  'social-telegram':
    'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
};

export const IconSlot: React.FC<IconSlotProps> = ({
  name,
  size = 20,
  strokeWidth = 1.5,
  tone = 'inherit',
  className = '',
}) => {
  // Exception: "logo" stays an empty 36px placeholder box
  if (name === 'logo') {
    return (
      <span
        aria-hidden="true"
        data-icon-slot="logo"
        className={`inline-block shrink-0 w-9 h-9 rounded-[10px] border border-dashed border-primary/40 bg-primary-soft ${className}`}
      />
    );
  }

  const toneClass = TONE_TEXT_CLASSES[tone];
  const socialPath = SOCIAL_BRAND_PATHS[name];

  if (socialPath) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
        data-icon-slot={name}
        className={`shrink-0 ${toneClass} ${className}`.trim()}
      >
        <path d={socialPath} />
      </svg>
    );
  }

  const LucideComponent = resolveIcon(name);

  return (
    <LucideComponent
      size={size}
      strokeWidth={strokeWidth}
      fill="none"
      aria-hidden="true"
      data-icon-slot={name}
      className={`shrink-0 ${toneClass} ${className}`.trim()}
    />
  );
};

export type IconChipTone = 'primary' | 'income' | 'expense' | 'warning' | 'neutral';

const CHIP_TONE_CLASSES: Record<IconChipTone, string> = {
  primary: 'bg-primary-soft text-primary-strong',
  income: 'bg-income-soft text-income-text',
  expense: 'bg-expense-soft text-expense-text',
  warning: 'bg-warning-soft text-warning-text',
  neutral: 'bg-background text-text-secondary',
};

interface IconChipProps {
  name: string;
  tone?: IconChipTone;
  size?: 'md' | 'lg';
  className?: string;
}

export const IconChip: React.FC<IconChipProps> = ({
  name,
  tone = 'primary',
  size = 'md',
  className = '',
}) => {
  const containerClass = size === 'lg' ? 'w-[88px] h-[88px]' : 'w-10 h-10';
  const iconSize = size === 'lg' ? 48 : 20;

  return (
    <span
      aria-hidden="true"
      className={`${containerClass} rounded-full inline-flex items-center justify-center shrink-0 ${CHIP_TONE_CLASSES[tone]} ${className}`.trim()}
    >
      <IconSlot name={name} size={iconSize} strokeWidth={1.75} />
    </span>
  );
};
