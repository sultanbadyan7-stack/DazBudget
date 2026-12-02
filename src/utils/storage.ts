import { AppState, Category } from '../types';

export const STORAGE_KEY = 'personal_expense_tracker_v2';
const LEGACY_STORAGE_KEY = 'personal_expense_tracker_v1';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_food', name: 'طعام', isDefault: true },
  { id: 'cat_transport', name: 'مواصلات', isDefault: true },
  { id: 'cat_bills', name: 'فواتير', isDefault: true },
  { id: 'cat_health', name: 'صحة', isDefault: true },
  { id: 'cat_entertainment', name: 'ترفيه', isDefault: true },
  { id: 'cat_other', name: 'أخرى', isDefault: true },
];

function createEmptyState(): AppState {
  return {
    transactions: [],
    categories: [...DEFAULT_CATEGORIES],
    installments: [],
    subscriptions: [],
    goals: [],
    savingsContributions: [],
    settings: {
      currency: 'SAR',
      dateFormat: 'D MMMM YYYY',
      theme: 'light',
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
      const initial = createEmptyState();
      // Preserve only display settings if upgrading from legacy pre-seeded storage
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        try {
          const legacyParsed = JSON.parse(legacyRaw) as Partial<AppState>;
          if (legacyParsed?.settings) {
            initial.settings = {
              currency: legacyParsed.settings.currency || 'SAR',
              dateFormat: legacyParsed.settings.dateFormat || 'D MMMM YYYY',
              theme: legacyParsed.settings.theme === 'dark' ? 'dark' : 'light',
            };
          }
        } catch {
          // Ignore malformed legacy payload
        }
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      }

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return { ok: true, data: initial };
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
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        savingsContributions: Array.isArray(parsed.savingsContributions)
          ? parsed.savingsContributions
          : [],
        settings: {
          currency: parsed.settings.currency || 'SAR',
          dateFormat: parsed.settings.dateFormat || 'D MMMM YYYY',
          theme: parsed.settings.theme === 'dark' ? 'dark' : 'light',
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
