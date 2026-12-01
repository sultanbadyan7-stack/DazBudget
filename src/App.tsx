import React, { useEffect, useRef, useState } from 'react';
import { CategoryModal } from './components/forms/CategoryModal';
import { InstallmentModal } from './components/forms/InstallmentModal';
import { SubscriptionModal } from './components/forms/SubscriptionModal';
import { TransactionModal } from './components/forms/TransactionModal';
import { CategoriesPage } from './components/pages/CategoriesPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { InstallmentsPage } from './components/pages/InstallmentsPage';
import { ReportsPage } from './components/pages/ReportsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { SubscriptionsPage } from './components/pages/SubscriptionsPage';
import { TransactionsPage } from './components/pages/TransactionsPage';
import { ConfirmDeleteModal } from './components/ui/ConfirmDeleteModal';
import {
  AppSettings,
  AppState,
  BannerMessage,
  BillingCycle,
  Category,
  Installment,
  PageId,
  Subscription,
  SubscriptionStatus,
  Transaction,
  TransactionType,
} from './types';
import { addMonthsISO, addYearsISO, generateId, getTodayISO } from './utils/formatters';
import { loadStateFromStorage, saveStateToStorage } from './utils/storage';

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'dashboard', label: 'لوحة المعلومات' },
  { id: 'expenses', label: 'المصاريف' },
  { id: 'income', label: 'الدخل' },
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
  const [banner, setBanner] = useState<BannerMessage | null>(null);

  // Responsive menus
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tabletDrawerOpen, setTabletDrawerOpen] = useState(false);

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

  const bannerTimerRef = useRef<number | null>(null);

  const loadData = () => {
    const res = loadStateFromStorage();
    if (res.ok && res.data) {
      setAppState(res.data);
      setStorageError(null);
    } else {
      setStorageError(res.error ?? 'فشل القراءة من التخزين المحلي');
    }
  };

  useEffect(() => {
    loadData();
    return () => {
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  // Close menus on Escape
  useEffect(() => {
    if (!mobileMenuOpen && !tabletDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setTabletDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, tabletDrawerOpen]);

  const showBanner = (type: 'success' | 'error', text: string) => {
    setBanner({ type, text });
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner(null);
    }, 3500);
  };

  const commitState = (updater: (prev: AppState) => AppState, successText?: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      const ok = saveStateToStorage(next);
      if (!ok) {
        setStorageError('فشل حفظ البيانات في التخزين المحلي.');
      } else if (successText) {
        showBanner('success', successText);
      }
      return next;
    });
  };

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setTabletDrawerOpen(false);
    window.scrollTo({ top: 0 });
  };

  // Transaction Handlers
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
      data.id ? 'تم تحديث العملية بنجاح' : 'تمت إضافة العملية بنجاح'
    );
    setTxModal((prev) => ({ ...prev, open: false, editing: null }));
  };

  // Installment Handlers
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
      data.id ? 'تم تحديث القسط بنجاح' : 'تمت إضافة القسط بنجاح'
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
    }, 'تم تعليم الدفعة كمدفوعة وخصمها من الرصيد');
  };

  // Subscription Handlers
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
      data.id ? 'تم تحديث الاشتراك بنجاح' : 'تمت إضافة الاشتراك بنجاح'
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
    }, 'تم تسجيل دفع الاشتراك وتحديث موعد الاستحقاق القادم');
  };

  // Category Handlers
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
      data.id ? 'تم تحديث التصنيف بنجاح' : 'تمت إضافة التصنيف بنجاح'
    );
    setCatModal({ open: false, editing: null });
  };

  // Confirm Delete Handler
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

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activePage)?.label ?? 'لوحة المعلومات';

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

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#1F2933] flex flex-col lg:flex-row">
      {/* Desktop Fixed Right Sidebar (240px) */}
      <aside
        aria-label="التنقل الرئيسي"
        className="hidden lg:flex lg:flex-col lg:w-[240px] lg:shrink-0 bg-white border-l border-[#D9DEE3] lg:sticky lg:top-0 lg:h-screen"
      >
        <div className="px-6 py-5 border-b border-[#D9DEE3]">
          <span className="text-[18px] font-bold text-[#1F2933] whitespace-nowrap">
            المصاريف الشخصية
          </span>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-4 py-2.5 text-right text-[16px] rounded-[4px] transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EBF2F7] text-[#1F4E79] font-bold border-r-[4px] border-[#1F4E79]'
                    : 'text-[#1F2933] font-normal hover:bg-[#FAFAF7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#D9DEE3] px-4 sm:px-6 h-[56px] flex items-center justify-between gap-4">
        <span className="text-[18px] font-bold text-[#1F2933] truncate">{currentNavLabel}</span>
        <button
          type="button"
          onClick={() => {
            if (window.innerWidth < 640) {
              setMobileMenuOpen(true);
            } else {
              setTabletDrawerOpen(true);
            }
          }}
          className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap shrink-0"
        >
          القائمة
        </button>
      </header>

      {/* Mobile Full-Screen Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-white flex flex-col sm:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="قائمة الصفحات"
        >
          <div className="h-[56px] px-4 border-b border-[#D9DEE3] flex items-center justify-between">
            <span className="text-[18px] font-bold text-[#1F2933]">القائمة</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px]"
            >
              إغلاق
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[48px] px-4 py-3 text-right text-[16px] rounded-[4px] border transition-colors ${
                    isActive
                      ? 'bg-[#EBF2F7] text-[#1F4E79] font-bold border-[#1F4E79]'
                      : 'bg-white text-[#1F2933] border-[#D9DEE3] hover:bg-[#FAFAF7]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Tablet Right-Side Drawer */}
      {tabletDrawerOpen && (
        <div
          className="fixed inset-0 z-50 hidden sm:flex lg:hidden justify-start bg-[#1F2933]/35"
          role="dialog"
          aria-modal="true"
          aria-label="قائمة الصفحات"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setTabletDrawerOpen(false);
            }
          }}
        >
          <div className="w-[260px] h-full bg-white border-l border-[#D9DEE3] shadow-[0_12px_32px_rgba(31,41,51,0.14)] flex flex-col">
            <div className="h-[56px] px-4 border-b border-[#D9DEE3] flex items-center justify-between">
              <span className="text-[18px] font-bold text-[#1F2933]">القائمة</span>
              <button
                type="button"
                onClick={() => setTabletDrawerOpen(false)}
                className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px]"
              >
                إغلاق
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-4 py-2.5 text-right text-[16px] rounded-[4px] transition-colors ${
                      isActive
                        ? 'bg-[#EBF2F7] text-[#1F4E79] font-bold border-r-[4px] border-[#1F4E79]'
                        : 'text-[#1F2933] hover:bg-[#FAFAF7]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-20 sm:pb-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
          {/* Global Storage Error Banner */}
          {storageError && (
            <div
              role="alert"
              className="bg-[#FDF2F0] border border-[#F0CFC9] text-[#B3402F] rounded-[8px] p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <span className="text-[14px] font-medium">{storageError}</span>
              <button
                type="button"
                onClick={loadData}
                className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#B3402F] bg-white border border-[#B3402F] rounded-[4px] hover:bg-[#FDF2F0]"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* Transient Feedback Banner */}
          {banner && (
            <div
              role={banner.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className={`rounded-[8px] p-4 border flex items-center justify-between gap-3 text-[14px] font-medium ${
                banner.type === 'success'
                  ? 'bg-[#EFF7F2] border-[#CBE5D5] text-[#2F7D4F]'
                  : 'bg-[#FDF2F0] border-[#F0CFC9] text-[#B3402F]'
              }`}
            >
              <span>{banner.text}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="min-h-[44px] px-3 py-1 text-[14px] hover:underline whitespace-nowrap"
              >
                إغلاق
              </button>
            </div>
          )}

          {appState && (
            <>
              {activePage === 'dashboard' && <DashboardPage state={appState} />}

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
                />
              )}

              {activePage === 'reports' && <ReportsPage state={appState} />}

              {activePage === 'settings' && (
                <SettingsPage
                  settings={appState.settings}
                  onUpdateSettings={handleUpdateSettings}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Bar (4 text slots) */}
      <nav
        aria-label="التنقل السريع للجوال"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#D9DEE3] grid grid-cols-4 h-[52px]"
      >
        {(
          [
            { id: 'dashboard', label: 'لوحة المعلومات' },
            { id: 'expenses', label: 'المصاريف' },
            { id: 'income', label: 'الدخل' },
          ] as { id: PageId; label: string }[]
        ).map((tab) => {
          const isActive = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] px-1 text-[12px] flex items-center justify-center text-center whitespace-nowrap transition-colors ${
                isActive
                  ? 'text-[#1F4E79] font-bold bg-[#EBF2F7]'
                  : 'text-[#52606D] font-medium hover:text-[#1F2933]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`min-h-[44px] px-1 text-[12px] flex items-center justify-center text-center whitespace-nowrap transition-colors ${
            !['dashboard', 'expenses', 'income'].includes(activePage)
              ? 'text-[#1F4E79] font-bold bg-[#EBF2F7]'
              : 'text-[#52606D] font-medium hover:text-[#1F2933]'
          }`}
        >
          المزيد
        </button>
      </nav>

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
        </>
      )}
    </div>
  );
}
