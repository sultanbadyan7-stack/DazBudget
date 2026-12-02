import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CategoryModal } from './components/forms/CategoryModal';
import { ConfirmDeleteGoalModal } from './components/forms/ConfirmDeleteGoalModal';
import { GoalContributionModal } from './components/forms/GoalContributionModal';
import { GoalModal } from './components/forms/GoalModal';
import { InstallmentModal } from './components/forms/InstallmentModal';
import { SubscriptionModal } from './components/forms/SubscriptionModal';
import { TransactionModal } from './components/forms/TransactionModal';
import { CategoriesPage } from './components/pages/CategoriesPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { GoalsPage } from './components/pages/GoalsPage';
import { InstallmentsPage } from './components/pages/InstallmentsPage';
import { ReportsPage } from './components/pages/ReportsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { SubscriptionsPage } from './components/pages/SubscriptionsPage';
import { TransactionsPage } from './components/pages/TransactionsPage';
import { ConfirmDeleteModal } from './components/ui/ConfirmDeleteModal';
import { IconSlot } from './components/ui/IconSlot';
import { Logo } from './components/ui/Logo';
import { ErrorState, LoadingState } from './components/ui/StateViews';
import { ToastContainer, ToastItem, ToastTone } from './components/ui/ToastContainer';
import {
  AppSettings,
  AppState,
  BillingCycle,
  Category,
  Installment,
  PageId,
  SavingsContribution,
  SavingsGoal,
  Subscription,
  SubscriptionStatus,
  ThemeMode,
  Transaction,
  TransactionType,
} from './types';
import {
  addMonthsISO,
  addYearsISO,
  generateId,
  getMonthKey,
  getTodayISO,
} from './utils/formatters';
import { computeStateAvailableBalance, getGoalSavedAmount } from './utils/savings';
import { loadStateFromStorage, saveStateToStorage } from './utils/storage';

const SIDEBAR_STORAGE_KEY = 'budget_sidebar_collapsed_v1';

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'dashboard', label: 'لوحة المعلومات' },
  { id: 'expenses', label: 'المصاريف' },
  { id: 'income', label: 'الدخل' },
  { id: 'goals', label: 'الادخار والأهداف' },
  { id: 'installments', label: 'الأقساط' },
  { id: 'subscriptions', label: 'الاشتراكات' },
  { id: 'categories', label: 'التصنيفات' },
  { id: 'reports', label: 'التقارير والتصدير' },
  { id: 'settings', label: 'الإعدادات' },
];

type DeleteTarget =
  | { kind: 'transaction'; item: Transaction }
  | { kind: 'installment'; item: Installment }
  | { kind: 'subscription'; item: Subscription }
  | { kind: 'category'; item: Category; linkedCount: number };

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [appState, setAppState] = useState<AppState | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Persistent selected month across views
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getMonthKey(getTodayISO()));

  // Sidebar collapse state persisted in localStorage (desktop)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Tablet overlay drawer & Mobile "More" bottom sheet
  const [tabletDrawerOpen, setTabletDrawerOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastPausedRef = useRef(false);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  // Form modals
  const [txModal, setTxModal] = useState<{
    open: boolean;
    type: TransactionType;
    editing: Transaction | null;
  }>({ open: false, type: 'expense', editing: null });

  const [instModal, setInstModal] = useState<{
    open: boolean;
    editing: Installment | null;
  }>({ open: false, editing: null });

  const [subModal, setSubModal] = useState<{
    open: boolean;
    editing: Subscription | null;
  }>({ open: false, editing: null });

  const [catModal, setCatModal] = useState<{
    open: boolean;
    editing: Category | null;
  }>({ open: false, editing: null });

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  // Savings & Goals modals + celebration state
  const [goalModal, setGoalModal] = useState<{
    open: boolean;
    editing: SavingsGoal | null;
  }>({ open: false, editing: null });
  const [contribGoal, setContribGoal] = useState<SavingsGoal | null>(null);
  const [deleteGoalTarget, setDeleteGoalTarget] = useState<SavingsGoal | null>(null);
  const [justCompletedGoalId, setJustCompletedGoalId] = useState<string | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);

  const loadData = useCallback(() => {
    setIsLoading(true);
    const res = loadStateFromStorage();
    if (res.ok && res.data) {
      setAppState(res.data);
      setStorageError(null);
    } else {
      setStorageError(res.error ?? 'تعذّر تحميل البيانات');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadData();
    const timersMap = toastTimersRef.current;
    return () => {
      timersMap.forEach((timerId) => window.clearTimeout(timerId));
      timersMap.clear();
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, [loadData]);

  // Sync theme class on <html>
  const currentTheme: ThemeMode = appState?.settings.theme === 'dark' ? 'dark' : 'light';
  useEffect(() => {
    const root = document.documentElement;
    if (currentTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [currentTheme]);

  // Online / Offline indicator
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Close tablet drawer or mobile more sheet on Escape
  useEffect(() => {
    if (!tabletDrawerOpen && !mobileMoreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTabletDrawerOpen(false);
        setMobileMoreOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [tabletDrawerOpen, mobileMoreOpen]);

  const dismissToast = useCallback((id: string) => {
    const existing = toastTimersRef.current.get(id);
    if (existing) {
      window.clearTimeout(existing);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: ToastTone, text: string) => {
      const id = generateId('toast');
      const duration = tone === 'warning' || tone === 'error' ? 8000 : 4000;
      setToasts((prev) => [{ id, tone, text }, ...prev].slice(0, 3));
      const timerId = window.setTimeout(() => {
        if (!toastPausedRef.current) {
          dismissToast(id);
        } else {
          // Retry briefly after unpause
          const retryId = window.setTimeout(() => dismissToast(id), 2500);
          toastTimersRef.current.set(id, retryId);
        }
      }, duration);
      toastTimersRef.current.set(id, timerId);
    },
    [dismissToast]
  );

  const toggleDesktopSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage failure for UI pref
      }
      return next;
    });
  };

  const commitState = (updater: (prev: AppState) => AppState, successText?: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      const ok = saveStateToStorage(next);
      if (!ok) {
        pushToast('error', 'فشل حفظ البيانات في التخزين المحلي');
      } else if (successText) {
        pushToast('success', successText);
      }
      return next;
    });
  };

  const handleToggleTheme = () => {
    if (!appState) return;
    const nextTheme: ThemeMode = currentTheme === 'dark' ? 'light' : 'dark';
    commitState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: nextTheme,
      },
    }));
  };

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    setTabletDrawerOpen(false);
    setMobileMoreOpen(false);
    window.scrollTo({ top: 0 });
  };

  const handleSaveTransaction = (data: {
    id?: string;
    type: TransactionType;
    amount: number;
    date: string;
    categoryId: string;
    description: string;
  }) => {
    const nowISO = getTodayISO();
    commitState(
      (prev) => {
        if (data.id) {
          return {
            ...prev,
            transactions: prev.transactions.map((tx) =>
              tx.id === data.id
                ? {
                    ...tx,
                    type: data.type,
                    amount: data.amount,
                    date: data.date,
                    categoryId: data.categoryId,
                    description: data.description,
                  }
                : tx
            ),
          };
        }
        const created: Transaction = {
          id: generateId('tx'),
          type: data.type,
          amount: data.amount,
          date: data.date,
          categoryId: data.categoryId,
          description: data.description,
          createdAt: nowISO,
        };
        return {
          ...prev,
          transactions: [created, ...prev.transactions],
        };
      },
      'تم حفظ العملية'
    );
    setTxModal((prev) => ({ ...prev, open: false, editing: null }));
  };

  const handleSaveInstallment = (data: {
    id?: string;
    name: string;
    totalAmount: number;
    count: number;
    monthlyAmount: number;
    startDate: string;
  }) => {
    commitState(
      (prev) => {
        if (data.id) {
          return {
            ...prev,
            installments: prev.installments.map((inst) => {
              if (inst.id !== data.id) return inst;
              const existingMap = new Map(inst.payments.map((p) => [p.number, p]));
              const payments = Array.from({ length: data.count }, (_, idx) => {
                const num = idx + 1;
                const old = existingMap.get(num);
                if (old && old.status === 'paid') {
                  return old;
                }
                return {
                  number: num,
                  dueDate: addMonthsISO(data.startDate, idx),
                  status: 'remaining' as const,
                };
              });
              return {
                ...inst,
                name: data.name,
                totalAmount: data.totalAmount,
                count: data.count,
                monthlyAmount: data.monthlyAmount,
                startDate: data.startDate,
                payments,
              };
            }),
          };
        }

        const newInst: Installment = {
          id: generateId('inst'),
          name: data.name,
          totalAmount: data.totalAmount,
          count: data.count,
          monthlyAmount: data.monthlyAmount,
          startDate: data.startDate,
          payments: Array.from({ length: data.count }, (_, idx) => ({
            number: idx + 1,
            dueDate: addMonthsISO(data.startDate, idx),
            status: 'remaining',
          })),
        };
        return {
          ...prev,
          installments: [newInst, ...prev.installments],
        };
      },
      data.id ? 'تم تحديث القسط' : 'تم حفظ القسط'
    );
    setInstModal({ open: false, editing: null });
  };

  const handleMarkInstallmentPaid = (installmentId: string, paymentNumber: number) => {
    const todayISO = getTodayISO();
    commitState((prev) => {
      const target = prev.installments.find((i) => i.id === installmentId);
      if (!target) return prev;
      const targetPayment = target.payments.find((p) => p.number === paymentNumber);
      if (!targetPayment || targetPayment.status === 'paid') return prev;

      const updatedInstallments = prev.installments.map((inst) => {
        if (inst.id !== installmentId) return inst;
        return {
          ...inst,
          payments: inst.payments.map((p) =>
            p.number === paymentNumber ? { ...p, status: 'paid' as const, paidAt: todayISO } : p
          ),
        };
      });

      const expenseTx: Transaction = {
        id: generateId('tx'),
        type: 'expense',
        amount: target.monthlyAmount,
        date: todayISO,
        categoryId: prev.categories.find((c) => c.id === 'cat_bills')?.id ?? 'cat_other',
        description: `قسط: ${target.name} (دفعة ${paymentNumber} من ${target.count})`,
        createdAt: todayISO,
        sourceRef: `${installmentId}_${paymentNumber}`,
      };

      return {
        ...prev,
        installments: updatedInstallments,
        transactions: [expenseTx, ...prev.transactions],
      };
    }, 'تم تعليم الدفعة كمدفوعة');
  };

  const handleSaveSubscription = (data: {
    id?: string;
    name: string;
    amount: number;
    cycle: BillingCycle;
    nextDueDate: string;
    status: SubscriptionStatus;
  }) => {
    commitState(
      (prev) => {
        if (data.id) {
          return {
            ...prev,
            subscriptions: prev.subscriptions.map((sub) =>
              sub.id === data.id ? { ...sub, ...data } : sub
            ),
          };
        }
        const created: Subscription = {
          id: generateId('sub'),
          name: data.name,
          amount: data.amount,
          cycle: data.cycle,
          nextDueDate: data.nextDueDate,
          status: data.status,
        };
        return {
          ...prev,
          subscriptions: [created, ...prev.subscriptions],
        };
      },
      data.id ? 'تم تحديث الاشتراك' : 'تم حفظ الاشتراك'
    );
    setSubModal({ open: false, editing: null });
  };

  const handleMarkSubscriptionPaid = (sub: Subscription) => {
    const todayISO = getTodayISO();
    const nextDate =
      sub.cycle === 'monthly'
        ? addMonthsISO(sub.nextDueDate, 1)
        : addYearsISO(sub.nextDueDate, 1);

    commitState((prev) => {
      const expenseTx: Transaction = {
        id: generateId('tx'),
        type: 'expense',
        amount: sub.amount,
        date: todayISO,
        categoryId: prev.categories.find((c) => c.id === 'cat_bills')?.id ?? 'cat_other',
        description: `اشتراك: ${sub.name}`,
        createdAt: todayISO,
        sourceRef: sub.id,
      };

      return {
        ...prev,
        subscriptions: prev.subscriptions.map((s) =>
          s.id === sub.id ? { ...s, nextDueDate: nextDate } : s
        ),
        transactions: [expenseTx, ...prev.transactions],
      };
    }, 'تم تسجيل دفع الاشتراك');
  };

  const handleSaveCategory = (data: { id?: string; name: string }) => {
    commitState(
      (prev) => {
        if (data.id) {
          return {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id === data.id ? { ...cat, name: data.name } : cat
            ),
          };
        }
        const created: Category = {
          id: generateId('cat'),
          name: data.name,
          isDefault: false,
        };
        return {
          ...prev,
          categories: [...prev.categories, created],
        };
      },
      data.id ? 'تم تحديث التصنيف' : 'تم حفظ التصنيف'
    );
    setCatModal({ open: false, editing: null });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.kind === 'transaction') {
      const targetId = deleteTarget.item.id;
      commitState(
        (prev) => ({
          ...prev,
          transactions: prev.transactions.filter((tx) => tx.id !== targetId),
        }),
        'تم حذف العملية'
      );
    } else if (deleteTarget.kind === 'installment') {
      const targetId = deleteTarget.item.id;
      commitState(
        (prev) => ({
          ...prev,
          installments: prev.installments.filter((i) => i.id !== targetId),
        }),
        'تم حذف القسط'
      );
    } else if (deleteTarget.kind === 'subscription') {
      const targetId = deleteTarget.item.id;
      commitState(
        (prev) => ({
          ...prev,
          subscriptions: prev.subscriptions.filter((s) => s.id !== targetId),
        }),
        'تم حذف الاشتراك'
      );
    } else if (deleteTarget.kind === 'category') {
      const targetId = deleteTarget.item.id;
      commitState(
        (prev) => ({
          ...prev,
          transactions: prev.transactions.map((tx) =>
            tx.categoryId === targetId ? { ...tx, categoryId: 'cat_other' } : tx
          ),
          categories: prev.categories.filter((c) => c.id !== targetId),
        }),
        'تم حذف التصنيف'
      );
    }

    setDeleteTarget(null);
  };

  const handleUpdateSettings = (nextSettings: AppSettings) => {
    commitState((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  const triggerGoalCelebration = useCallback((goalId: string) => {
    if (celebrationTimerRef.current) {
      window.clearTimeout(celebrationTimerRef.current);
    }
    setJustCompletedGoalId(goalId);
    celebrationTimerRef.current = window.setTimeout(() => {
      setJustCompletedGoalId(null);
    }, 1500);
  }, []);

  const handleSaveGoal = (data: {
    id?: string;
    name: string;
    targetAmount: number;
    targetDate?: string;
    startingAmount?: number;
  }) => {
    const todayISO = getTodayISO();
    const nowISO = new Date().toISOString();
    let celebratedId: string | null = null;

    commitState(
      (prev) => {
        const contributions = prev.savingsContributions ?? [];
        const goals = prev.goals ?? [];

        if (data.id) {
          const updatedGoals = goals.map((g) => {
            if (g.id !== data.id) return g;
            const saved = getGoalSavedAmount(g.id, contributions);
            const wasCompleted = Boolean(g.completedAt) || saved >= g.targetAmount;
            const isNowCompleted = saved >= data.targetAmount && data.targetAmount > 0;
            if (!wasCompleted && isNowCompleted) {
              celebratedId = g.id;
            }
            return {
              ...g,
              name: data.name,
              targetAmount: data.targetAmount,
              targetDate: data.targetDate,
              completedAt: isNowCompleted ? (g.completedAt ?? todayISO) : undefined,
            };
          });
          return {
            ...prev,
            goals: updatedGoals,
          };
        }

        const newGoalId = generateId('goal');
        const startingAmount = data.startingAmount && data.startingAmount > 0 ? data.startingAmount : 0;
        const isCompletedOnCreate = startingAmount >= data.targetAmount && data.targetAmount > 0;
        if (isCompletedOnCreate) {
          celebratedId = newGoalId;
        }

        const createdGoal: SavingsGoal = {
          id: newGoalId,
          name: data.name,
          targetAmount: data.targetAmount,
          targetDate: data.targetDate,
          createdAt: nowISO,
          completedAt: isCompletedOnCreate ? todayISO : undefined,
        };

        const nextContributions =
          startingAmount > 0
            ? [
                {
                  id: generateId('sav'),
                  goalId: newGoalId,
                  goalName: data.name,
                  amount: startingAmount,
                  date: todayISO,
                  createdAt: nowISO,
                },
                ...contributions,
              ]
            : contributions;

        return {
          ...prev,
          goals: [createdGoal, ...goals],
          savingsContributions: nextContributions,
        };
      },
      data.id ? 'تم تحديث الهدف' : 'تم إنشاء الهدف'
    );

    if (celebratedId) {
      triggerGoalCelebration(celebratedId);
    }
    setGoalModal({ open: false, editing: null });
  };

  const handleSubmitGoalContribution = (data: {
    goalId: string;
    mode: 'add' | 'withdraw';
    amount: number;
  }) => {
    const todayISO = getTodayISO();
    const nowISO = new Date().toISOString();
    let celebratedId: string | null = null;

    commitState(
      (prev) => {
        const goals = prev.goals ?? [];
        const contributions = prev.savingsContributions ?? [];
        const targetGoal = goals.find((g) => g.id === data.goalId);
        if (!targetGoal) return prev;

        const signedAmount = data.mode === 'add' ? data.amount : -data.amount;
        const prevSaved = getGoalSavedAmount(data.goalId, contributions);
        const wasCompleted = Boolean(targetGoal.completedAt) || prevSaved >= targetGoal.targetAmount;
        const nextSaved = Math.max(0, Math.round((prevSaved + signedAmount) * 100) / 100);
        const isNowCompleted = nextSaved >= targetGoal.targetAmount && targetGoal.targetAmount > 0;

        if (!wasCompleted && isNowCompleted) {
          celebratedId = targetGoal.id;
        }

        const newContribution: SavingsContribution = {
          id: generateId('sav'),
          goalId: data.goalId,
          goalName: targetGoal.name,
          amount: signedAmount,
          date: todayISO,
          createdAt: nowISO,
        };

        return {
          ...prev,
          goals: goals.map((g) =>
            g.id === data.goalId
              ? {
                  ...g,
                  completedAt: isNowCompleted ? (g.completedAt ?? todayISO) : undefined,
                }
              : g
          ),
          savingsContributions: [newContribution, ...contributions],
        };
      },
      data.mode === 'add' ? 'تمت إضافة المبلغ إلى الهدف' : 'تم سحب المبلغ إلى رصيدك'
    );

    if (celebratedId) {
      triggerGoalCelebration(celebratedId);
    }
    setContribGoal(null);
  };

  const handleConfirmDeleteGoal = (restoreToBalance: boolean) => {
    if (!deleteGoalTarget) return;
    const goal = deleteGoalTarget;
    const todayISO = getTodayISO();
    const nowISO = new Date().toISOString();

    commitState((prev) => {
      const goals = prev.goals ?? [];
      const contributions = prev.savingsContributions ?? [];
      const savedAmount = getGoalSavedAmount(goal.id, contributions);

      const nextContributions =
        restoreToBalance && savedAmount > 0
          ? [
              {
                id: generateId('sav'),
                goalId: goal.id,
                goalName: goal.name,
                amount: -savedAmount,
                date: todayISO,
                createdAt: nowISO,
              },
              ...contributions,
            ]
          : contributions;

      return {
        ...prev,
        goals: goals.filter((g) => g.id !== goal.id),
        savingsContributions: nextContributions,
      };
    }, 'تم حذف الهدف');

    setDeleteGoalTarget(null);
  };

  const getDeleteDialogInfo = (): { name: string; extra?: string } => {
    if (!deleteTarget) return { name: '' };
    if (deleteTarget.kind === 'transaction') {
      return {
        name:
          deleteTarget.item.description ||
          (deleteTarget.item.type === 'expense' ? 'المصروف' : 'الدخل'),
      };
    }
    if (deleteTarget.kind === 'installment') {
      return { name: deleteTarget.item.name };
    }
    if (deleteTarget.kind === 'subscription') {
      return { name: deleteTarget.item.name };
    }
    const { item, linkedCount } = deleteTarget;
    return {
      name: item.name,
      extra:
        linkedCount > 0
          ? `يرتبط بهذا التصنيف ${linkedCount} عملية، وسيتم نقلها تلقائياً إلى تصنيف "أخرى" عند الحذف.`
          : undefined,
    };
  };

  const deleteDialogInfo = getDeleteDialogInfo();

  const renderSidebarNav = (collapsed: boolean, onSelect?: () => void) => (
    <nav className="flex-1 py-2 space-y-1.5 overflow-y-auto" aria-label="التنقل الرئيسي">
      {NAV_ITEMS.map((item) => {
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              navigateTo(item.id);
              onSelect?.();
            }}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
            title={collapsed ? item.label : undefined}
            className={`w-full min-h-[44px] flex items-center ${
              collapsed ? 'justify-center px-2' : 'justify-start gap-3 px-3.5'
            } py-2.5 text-start text-[15px] rounded-full transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-primary-soft text-primary-strong font-semibold'
                : 'text-text font-normal hover:bg-background'
            }`}
          >
            <IconSlot
              name={`nav-${item.id}`}
              size={20}
              tone={isActive ? 'primary' : 'neutral'}
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-text flex flex-col">
      {/* Offline Top Amber Bar */}
      {!isOnline && (
        <div
          role="status"
          className="w-full bg-warning-soft border-b border-warning/30 text-warning-text text-[13px] font-medium py-2 px-4 flex items-center justify-center gap-2"
        >
          <IconSlot name="offline" size={20} />
          <span>لا يوجد اتصال بالإنترنت</span>
        </div>
      )}

      <div className="flex-1 flex">
        {/* DESKTOP (>= 1024px): Right-side collapsible sidebar, open by default */}
        <aside
          aria-label="الشريط الجانبي"
          className={`hidden lg:flex lg:flex-col shrink-0 bg-card border-e border-border sticky top-0 h-screen transition-[width] duration-200 p-3 ${
            sidebarCollapsed ? 'w-[76px]' : 'w-[256px]'
          }`}
        >
          {/* Top: 36px logo + app name ("رصيدي", bold 18px) + collapse button */}
          <div
            className={`flex items-center ${
              sidebarCollapsed ? 'flex-col gap-2 py-2' : 'justify-between gap-2 px-2 py-2'
            }`}
          >
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              aria-label="العودة إلى لوحة المعلومات"
              className="inline-flex items-center gap-3 text-start rounded-[12px] p-1 hover:opacity-85 transition-opacity min-w-0"
            >
              <Logo size={36} decorative={!sidebarCollapsed} />
              {!sidebarCollapsed && (
                <span className="text-[18px] font-bold text-text truncate">رصيدي</span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleDesktopSidebar}
              aria-label={sidebarCollapsed ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية'}
              title={sidebarCollapsed ? 'توسيع القائمة' : 'طي القائمة'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft active:scale-95 transition-all shrink-0"
            >
              <IconSlot name={sidebarCollapsed ? 'sidebar-expand' : 'sidebar-collapse'} size={20} />
            </button>
          </div>

          {/* Light divider and 24px gap */}
          <div className="border-t border-border mt-3 mb-6" />

          {renderSidebarNav(sidebarCollapsed)}
        </aside>

        {/* TABLET (768px - 1023px): Collapsed rail by default; opens as overlay with light dim backdrop */}
        <aside
          aria-label="الشريط الجانبي للتابلت"
          className="hidden md:flex lg:hidden flex-col shrink-0 w-[76px] bg-card border-e border-border sticky top-0 h-screen p-3"
        >
          <div className="flex flex-col items-center gap-2 py-2">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              aria-label="العودة إلى لوحة المعلومات"
              className="p-1 rounded-[12px]"
            >
              <Logo size={36} decorative={false} />
            </button>
            <button
              type="button"
              onClick={() => setTabletDrawerOpen(true)}
              aria-label="فتح القائمة الجانبية"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
            >
              <IconSlot name="sidebar-expand" size={20} />
            </button>
          </div>
          <div className="border-t border-border mt-3 mb-6" />
          {renderSidebarNav(true)}
        </aside>

        {/* Tablet Overlay Drawer */}
        {tabletDrawerOpen && (
          <div
            className="fixed inset-0 z-50 hidden md:flex lg:hidden justify-start bg-black/30"
            role="dialog"
            aria-modal="true"
            aria-label="القائمة الجانبية"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setTabletDrawerOpen(false);
              }
            }}
          >
            <div className="w-[260px] h-full bg-card border-e border-border p-3 flex flex-col animate-modal-in">
              <div className="flex items-center justify-between gap-2 px-2 py-2">
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="inline-flex items-center gap-3 text-start rounded-[12px] p-1"
                >
                  <Logo size={36} decorative />
                  <span className="text-[18px] font-bold text-text">رصيدي</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTabletDrawerOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-text hover:bg-background"
                >
                  <IconSlot name="close" size={20} />
                </button>
              </div>
              <div className="border-t border-border mt-3 mb-6" />
              {renderSidebarNav(false, () => setTabletDrawerOpen(false))}
            </div>
          </div>
        )}

        {/* Main Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* MOBILE (< 768px): Fixed simple top bar (32px logo + name, sun/moon toggle at far end) */}
          <header className="md:hidden sticky top-0 z-30 bg-card border-b border-border h-[60px] px-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="inline-flex items-center gap-2.5 text-start"
            >
              <Logo size={32} decorative />
              <span className="text-[18px] font-bold text-text">رصيدي</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={currentTheme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-border bg-background text-text-secondary hover:text-primary-strong active:scale-95 transition-all"
            >
              <IconSlot name={currentTheme === 'dark' ? 'theme-light' : 'theme-dark'} size={20} />
            </button>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 pb-28 md:pb-10">
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 pt-6 md:pt-8">
              {isLoading ? (
                <LoadingState minHeightClass="min-h-[320px]" />
              ) : storageError ? (
                <div className="bg-card border border-border rounded-[16px] p-6">
                  <ErrorState message={storageError} onRetry={loadData} />
                </div>
              ) : (
                appState && (
                  <>
                    {activePage === 'dashboard' && (
                      <DashboardPage
                        state={appState}
                        selectedMonth={selectedMonth}
                        onChangeMonth={setSelectedMonth}
                        onNavigate={navigateTo}
                        onQuickAdd={() => setTxModal({ open: true, type: 'expense', editing: null })}
                        onCreateGoal={() => setGoalModal({ open: true, editing: null })}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'expenses' && (
                      <TransactionsPage
                        type="expense"
                        transactions={appState.transactions}
                        categories={appState.categories}
                        currency={appState.settings.currency}
                        dateFormat={appState.settings.dateFormat}
                        onAdd={() => setTxModal({ open: true, type: 'expense', editing: null })}
                        onEdit={(item) => setTxModal({ open: true, type: 'expense', editing: item })}
                        onDelete={(item) => setDeleteTarget({ kind: 'transaction', item })}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'income' && (
                      <TransactionsPage
                        type="income"
                        transactions={appState.transactions}
                        categories={appState.categories}
                        currency={appState.settings.currency}
                        dateFormat={appState.settings.dateFormat}
                        onAdd={() => setTxModal({ open: true, type: 'income', editing: null })}
                        onEdit={(item) => setTxModal({ open: true, type: 'income', editing: item })}
                        onDelete={(item) => setDeleteTarget({ kind: 'transaction', item })}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'goals' && (
                      <GoalsPage
                        goals={appState.goals ?? []}
                        contributions={appState.savingsContributions ?? []}
                        availableBalance={computeStateAvailableBalance(appState)}
                        currency={appState.settings.currency}
                        dateFormat={appState.settings.dateFormat}
                        justCompletedGoalId={justCompletedGoalId}
                        onCreateGoal={() => setGoalModal({ open: true, editing: null })}
                        onEditGoal={(goal) => setGoalModal({ open: true, editing: goal })}
                        onDeleteGoal={(goal) => setDeleteGoalTarget(goal)}
                        onContribute={(goal) => setContribGoal(goal)}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'installments' && (
                      <InstallmentsPage
                        installments={appState.installments}
                        currency={appState.settings.currency}
                        dateFormat={appState.settings.dateFormat}
                        onAdd={() => setInstModal({ open: true, editing: null })}
                        onEdit={(item) => setInstModal({ open: true, editing: item })}
                        onDelete={(item) => setDeleteTarget({ kind: 'installment', item })}
                        onMarkPaymentPaid={handleMarkInstallmentPaid}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'subscriptions' && (
                      <SubscriptionsPage
                        subscriptions={appState.subscriptions}
                        currency={appState.settings.currency}
                        dateFormat={appState.settings.dateFormat}
                        onAdd={() => setSubModal({ open: true, editing: null })}
                        onEdit={(item) => setSubModal({ open: true, editing: item })}
                        onDelete={(item) => setDeleteTarget({ kind: 'subscription', item })}
                        onMarkPaid={handleMarkSubscriptionPaid}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'categories' && (
                      <CategoriesPage
                        categories={appState.categories}
                        transactions={appState.transactions}
                        onAdd={() => setCatModal({ open: true, editing: null })}
                        onEdit={(category) => setCatModal({ open: true, editing: category })}
                        onDelete={(category, linkedCount) =>
                          setDeleteTarget({ kind: 'category', item: category, linkedCount })
                        }
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}

                    {activePage === 'reports' && (
                      <ReportsPage
                        state={appState}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                        onQuickAdd={() => setTxModal({ open: true, type: 'expense', editing: null })}
                      />
                    )}

                    {activePage === 'settings' && (
                      <SettingsPage
                        settings={appState.settings}
                        onUpdateSettings={handleUpdateSettings}
                        theme={currentTheme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}
                  </>
                )
              )}
            </div>
          </main>
        </div>
      </div>

      {/* MOBILE (< 768px): Round teal floating action button above bottom bar */}
      <button
        type="button"
        onClick={() => setTxModal({ open: true, type: 'expense', editing: null })}
        aria-label="إضافة عملية"
        className="md:hidden fixed bottom-20 end-4 z-40 w-14 h-14 rounded-full bg-primary-strong text-primary-on-strong shadow-[0_4px_14px_rgba(31,42,46,0.18)] dark:shadow-none flex items-center justify-center active:scale-95 transition-transform"
      >
        <IconSlot name="action-add" size={20} />
      </button>

      {/* MOBILE (< 768px): Fixed Bottom Bar (4 items + More) */}
      <nav
        aria-label="التنقل السريع للجوال"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-card border-t border-border grid grid-cols-5 h-[60px] px-1"
      >
        {(
          [
            { id: 'dashboard', label: 'الرئيسية' },
            { id: 'expenses', label: 'المصاريف' },
            { id: 'categories', label: 'التصنيفات' },
            { id: 'reports', label: 'التقارير' },
          ] as { id: PageId; label: string }[]
        ).map((tab) => {
          const isActive = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[12px] whitespace-nowrap transition-colors ${
                isActive ? 'text-primary-strong font-semibold' : 'text-text-secondary font-normal'
              }`}
            >
              <IconSlot name={`nav-${tab.id}`} size={24} tone={isActive ? 'primary' : 'neutral'} />
              <span className="truncate max-w-full px-1">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          aria-expanded={mobileMoreOpen}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[12px] whitespace-nowrap transition-colors ${
            ['income', 'goals', 'installments', 'subscriptions', 'settings'].includes(activePage)
              ? 'text-primary-strong font-semibold'
              : 'text-text-secondary font-normal'
          }`}
        >
          <IconSlot
            name="menu-more"
            size={24}
            tone={
              ['income', 'goals', 'installments', 'subscriptions', 'settings'].includes(activePage)
                ? 'primary'
                : 'neutral'
            }
          />
          <span>المزيد</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {mobileMoreOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end justify-center bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label="المزيد من الصفحات"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setMobileMoreOpen(false);
            }
          }}
        >
          <div className="w-full bg-card border-t border-border rounded-t-[20px] p-4 space-y-2 animate-modal-in">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-[18px] font-semibold text-text">المزيد</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="إغلاق"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-text"
              >
                <IconSlot name="close" size={20} />
              </button>
            </div>
            <div className="space-y-1 pt-1 pb-2">
              {(
                [
                  { id: 'income', label: 'الدخل' },
                  { id: 'goals', label: 'الادخار والأهداف' },
                  { id: 'installments', label: 'الأقساط' },
                  { id: 'subscriptions', label: 'الاشتراكات' },
                  { id: 'settings', label: 'الإعدادات' },
                ] as { id: PageId; label: string }[]
              ).map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[48px] px-4 py-2.5 flex items-center gap-3 text-start text-[15px] rounded-full transition-colors ${
                      isActive
                        ? 'bg-primary-soft text-primary-strong font-semibold'
                        : 'text-text hover:bg-background'
                    }`}
                  >
                    <IconSlot
                      name={`nav-${item.id}`}
                      size={20}
                      tone={isActive ? 'primary' : 'neutral'}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        onPauseChange={(paused) => {
          toastPausedRef.current = paused;
        }}
      />

      {/* Modals */}
      {appState && (
        <>
          <TransactionModal
            isOpen={txModal.open}
            type={txModal.type}
            categories={appState.categories}
            editingItem={txModal.editing}
            onClose={() => setTxModal((prev) => ({ ...prev, open: false, editing: null }))}
            onSave={handleSaveTransaction}
          />

          <InstallmentModal
            isOpen={instModal.open}
            editingItem={instModal.editing}
            onClose={() => setInstModal({ open: false, editing: null })}
            onSave={handleSaveInstallment}
          />

          <SubscriptionModal
            isOpen={subModal.open}
            editingItem={subModal.editing}
            onClose={() => setSubModal({ open: false, editing: null })}
            onSave={handleSaveSubscription}
          />

          <CategoryModal
            isOpen={catModal.open}
            categories={appState.categories}
            editingItem={catModal.editing}
            onClose={() => setCatModal({ open: false, editing: null })}
            onSave={handleSaveCategory}
          />

          <ConfirmDeleteModal
            isOpen={Boolean(deleteTarget)}
            itemName={deleteDialogInfo.name}
            extraMessage={deleteDialogInfo.extra}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
          />

          <GoalModal
            isOpen={goalModal.open}
            editingItem={goalModal.editing}
            availableBalance={computeStateAvailableBalance(appState)}
            currency={appState.settings.currency}
            onClose={() => setGoalModal({ open: false, editing: null })}
            onSave={handleSaveGoal}
          />

          <GoalContributionModal
            isOpen={Boolean(contribGoal)}
            goal={contribGoal}
            savedAmount={
              contribGoal
                ? getGoalSavedAmount(contribGoal.id, appState.savingsContributions ?? [])
                : 0
            }
            availableBalance={computeStateAvailableBalance(appState)}
            currency={appState.settings.currency}
            onClose={() => setContribGoal(null)}
            onSubmit={handleSubmitGoalContribution}
          />

          <ConfirmDeleteGoalModal
            isOpen={Boolean(deleteGoalTarget)}
            goal={deleteGoalTarget}
            savedAmount={
              deleteGoalTarget
                ? getGoalSavedAmount(deleteGoalTarget.id, appState.savingsContributions ?? [])
                : 0
            }
            currency={appState.settings.currency}
            onCancel={() => setDeleteGoalTarget(null)}
            onConfirm={handleConfirmDeleteGoal}
          />
        </>
      )}
    </div>
  );
}
