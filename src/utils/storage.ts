import { AppState, Category, Installment, Subscription, Transaction } from '../types';
import { addMonthsISO, getTodayISO, toISODate } from './formatters';

export const STORAGE_KEY = 'personal_expense_tracker_v1';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_food', name: 'طعام', isDefault: true },
  { id: 'cat_transport', name: 'مواصلات', isDefault: true },
  { id: 'cat_bills', name: 'فواتير', isDefault: true },
  { id: 'cat_health', name: 'صحة', isDefault: true },
  { id: 'cat_entertainment', name: 'ترفيه', isDefault: true },
  { id: 'cat_other', name: 'أخرى', isDefault: true },
];

function createSeedData(): AppState {
  const now = new Date();
  const todayISO = toISODate(now);

  const monthOffsetDate = (monthsAgo: number, day: number): string => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, maxDay));
    return toISODate(d);
  };

  const addDays = (days: number): string => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return toISODate(d);
  };

  const categories: Category[] = [
    ...DEFAULT_CATEGORIES,
    { id: 'cat_salary', name: 'راتب', isDefault: false },
    { id: 'cat_freelance', name: 'عمل حر', isDefault: false },
  ];

  const transactions: Transaction[] = [
    // Current month (0)
    {
      id: 'tx_1',
      type: 'income',
      amount: 12500,
      date: monthOffsetDate(0, 1),
      categoryId: 'cat_salary',
      description: 'الراتب الشهري',
      createdAt: todayISO,
    },
    {
      id: 'tx_2',
      type: 'income',
      amount: 1850,
      date: monthOffsetDate(0, Math.min(now.getDate(), 14)),
      categoryId: 'cat_freelance',
      description: 'استشارة تصميم واجهات',
      createdAt: todayISO,
    },
    {
      id: 'tx_3',
      type: 'expense',
      amount: 1450,
      date: monthOffsetDate(0, 2),
      categoryId: 'cat_bills',
      description: 'فاتورة الكهرباء والإنترنت المنزلي',
      createdAt: todayISO,
    },
    {
      id: 'tx_4',
      type: 'expense',
      amount: 920,
      date: monthOffsetDate(0, Math.min(now.getDate(), 6)),
      categoryId: 'cat_food',
      description: 'مشتريات البقالة الأسبوعية',
      createdAt: todayISO,
    },
    {
      id: 'tx_5',
      type: 'expense',
      amount: 340,
      date: monthOffsetDate(0, Math.min(now.getDate(), 9)),
      categoryId: 'cat_transport',
      description: 'وقود وتنقلات',
      createdAt: todayISO,
    },
    {
      id: 'tx_6',
      type: 'expense',
      amount: 480,
      date: monthOffsetDate(0, Math.min(now.getDate(), 11)),
      categoryId: 'cat_health',
      description: 'فحص دوري وصيدلية',
      createdAt: todayISO,
    },
    {
      id: 'tx_7',
      type: 'expense',
      amount: 260,
      date: monthOffsetDate(0, Math.min(now.getDate(), 12)),
      categoryId: 'cat_entertainment',
      description: 'كتب واشتراكات ثقافية',
      createdAt: todayISO,
    },

    // 1 month ago
    {
      id: 'tx_8',
      type: 'income',
      amount: 12500,
      date: monthOffsetDate(1, 1),
      categoryId: 'cat_salary',
      description: 'الراتب الشهري',
      createdAt: todayISO,
    },
    {
      id: 'tx_9',
      type: 'expense',
      amount: 2100,
      date: monthOffsetDate(1, 4),
      categoryId: 'cat_bills',
      description: 'فواتير الخدمات الشهرية',
      createdAt: todayISO,
    },
    {
      id: 'tx_10',
      type: 'expense',
      amount: 1650,
      date: monthOffsetDate(1, 12),
      categoryId: 'cat_food',
      description: 'تموين ومطاعم',
      createdAt: todayISO,
    },
    {
      id: 'tx_11',
      type: 'expense',
      amount: 620,
      date: monthOffsetDate(1, 18),
      categoryId: 'cat_transport',
      description: 'صيانة دورية للسيارة',
      createdAt: todayISO,
    },

    // 2 months ago
    {
      id: 'tx_12',
      type: 'income',
      amount: 12500,
      date: monthOffsetDate(2, 1),
      categoryId: 'cat_salary',
      description: 'الراتب الشهري',
      createdAt: todayISO,
    },
    {
      id: 'tx_13',
      type: 'income',
      amount: 2400,
      date: monthOffsetDate(2, 16),
      categoryId: 'cat_freelance',
      description: 'تطوير مشروع جانبي',
      createdAt: todayISO,
    },
    {
      id: 'tx_14',
      type: 'expense',
      amount: 1950,
      date: monthOffsetDate(2, 7),
      categoryId: 'cat_food',
      description: 'مصاريف غذائية',
      createdAt: todayISO,
    },
    {
      id: 'tx_15',
      type: 'expense',
      amount: 1320,
      date: monthOffsetDate(2, 19),
      categoryId: 'cat_bills',
      description: 'فاتورة المياه والكهرباء',
      createdAt: todayISO,
    },
    {
      id: 'tx_16',
      type: 'expense',
      amount: 850,
      date: monthOffsetDate(2, 22),
      categoryId: 'cat_other',
      description: 'مستلزمات منزلية',
      createdAt: todayISO,
    },

    // 3 months ago
    {
      id: 'tx_17',
      type: 'income',
      amount: 12000,
      date: monthOffsetDate(3, 1),
      categoryId: 'cat_salary',
      description: 'الراتب الشهري',
      createdAt: todayISO,
    },
    {
      id: 'tx_18',
      type: 'expense',
      amount: 1580,
      date: monthOffsetDate(3, 8),
      categoryId: 'cat_food',
      description: 'البقالة الشهرية',
      createdAt: todayISO,
    },
    {
      id: 'tx_19',
      type: 'expense',
      amount: 1280,
      date: monthOffsetDate(3, 14),
      categoryId: 'cat_bills',
      description: 'فواتير الاتصالات والكهرباء',
      createdAt: todayISO,
    },

    // 4 months ago
    {
      id: 'tx_20',
      type: 'income',
      amount: 12000,
      date: monthOffsetDate(4, 1),
      categoryId: 'cat_salary',
      description: 'الراتب الشهري',
      createdAt: todayISO,
    },
    {
      id: 'tx_21',
      type: 'expense',
      amount: 3200,
      date: monthOffsetDate(4, 10),
      categoryId: 'cat_health',
      description: 'علاج أسنان',
      createdAt: todayISO,
    },
    {
      id: 'tx_22',
      type: 'expense',
      amount: 1400,
      date: monthOffsetDate(4, 15),
      categoryId: 'cat_food',
      description: 'تموين المنزل',
      createdAt: todayISO,
    },

    // 5 months ago
    {
      id: 'tx_23',
      type: 'income',
      amount: 12000,
      date: monthOffsetDate(5, 1),
      categoryId: 'cat_salary',
      description: 'الراتب الشهري',
      createdAt: todayISO,
    },
    {
      id: 'tx_24',
      type: 'expense',
      amount: 1750,
      date: monthOffsetDate(5, 6),
      categoryId: 'cat_bills',
      description: 'فواتير الخدمات',
      createdAt: todayISO,
    },
    {
      id: 'tx_25',
      type: 'expense',
      amount: 950,
      date: monthOffsetDate(5, 18),
      categoryId: 'cat_entertainment',
      description: 'رحلة عائلية قصيرة',
      createdAt: todayISO,
    },
  ];

  const inst1Start = monthOffsetDate(3, 15);
  const inst1Upcoming = addDays(3);
  const installments: Installment[] = [
    {
      id: 'inst_1',
      name: 'جهاز حاسوب محمول للعمل',
      totalAmount: 4800,
      count: 6,
      monthlyAmount: 800,
      startDate: inst1Start,
      payments: Array.from({ length: 6 }, (_, i) => ({
        number: i + 1,
        dueDate: i === 3 ? inst1Upcoming : addMonthsISO(inst1Start, i),
        status: i < 3 ? 'paid' : 'remaining',
        paidAt: i < 3 ? addMonthsISO(inst1Start, i) : undefined,
      })),
    },
    {
      id: 'inst_2',
      name: 'تأمين السيارة السنوي',
      totalAmount: 2400,
      count: 4,
      monthlyAmount: 600,
      startDate: monthOffsetDate(1, 20),
      payments: Array.from({ length: 4 }, (_, i) => ({
        number: i + 1,
        dueDate: addMonthsISO(monthOffsetDate(1, 20), i),
        status: i < 1 ? 'paid' : 'remaining',
        paidAt: i < 1 ? monthOffsetDate(1, 20) : undefined,
      })),
    },
  ];

  const subscriptions: Subscription[] = [
    {
      id: 'sub_1',
      name: 'باقة الألياف البصرية المنزلية',
      amount: 287.5,
      cycle: 'monthly',
      nextDueDate: addDays(5),
      status: 'active',
    },
    {
      id: 'sub_2',
      name: 'مساحة التخزين السحابية',
      amount: 39.99,
      cycle: 'monthly',
      nextDueDate: addDays(14),
      status: 'active',
    },
    {
      id: 'sub_3',
      name: 'عضوية النادي الرياضي',
      amount: 2400,
      cycle: 'yearly',
      nextDueDate: addDays(60),
      status: 'paused',
    },
  ];

  return {
    transactions,
    categories,
    installments,
    subscriptions,
    settings: {
      currency: 'SAR',
      dateFormat: 'YYYY-MM-DD',
    },
  };
}

export interface StorageLoadResult {
  ok: boolean;
  data?: AppState;
  error?: string;
}

export function loadStateFromStorage(): StorageLoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return { ok: true, data: seed };
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      !Array.isArray(parsed.transactions) ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.installments) ||
      !Array.isArray(parsed.subscriptions) ||
      !parsed.settings
    ) {
      return { ok: false, error: 'تعذر قراءة بيانات التخزين المحلي بشكل سليم.' };
    }

    // Ensure all 6 default categories always exist
    const existingIds = new Set(parsed.categories.map((c) => c.id));
    const mergedCategories = [...parsed.categories];
    for (const defCat of DEFAULT_CATEGORIES) {
      if (!existingIds.has(defCat.id)) {
        mergedCategories.unshift(defCat);
      }
    }

    return {
      ok: true,
      data: {
        transactions: parsed.transactions,
        categories: mergedCategories,
        installments: parsed.installments,
        subscriptions: parsed.subscriptions,
        settings: {
          currency: parsed.settings.currency || 'SAR',
          dateFormat: parsed.settings.dateFormat || 'YYYY-MM-DD',
        },
      },
    };
  } catch {
    return {
      ok: false,
      error: 'حدث خطأ أثناء القراءة من التخزين المحلي للمتصفح.',
    };
  }
}

export function saveStateToStorage(state: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
