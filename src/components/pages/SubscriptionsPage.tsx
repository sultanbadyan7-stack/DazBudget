import React, { useMemo, useState } from 'react';
import { CurrencyCode, DateFormatPattern, Subscription, ThemeMode } from '../../types';
import { daysBetweenISO, formatRelativeDate, getTodayISO } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { Badge } from '../ui/Badge';
import { IconChip, IconSlot } from '../ui/IconSlot';
import { EmptyState } from '../ui/StateViews';

interface SubscriptionsPageProps {
  subscriptions: Subscription[];
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  onAdd: () => void;
  onEdit: (item: Subscription) => void;
  onDelete: (item: Subscription) => void;
  onMarkPaid: (item: Subscription) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

type StatusFilter = 'all' | 'active' | 'paused';

export const SubscriptionsPage: React.FC<SubscriptionsPageProps> = ({
  subscriptions,
  currency,
  onAdd,
  onEdit,
  onDelete,
  onMarkPaid,
  theme = 'light',
  onToggleTheme,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const todayISO = getTodayISO();

  const sortedAndFiltered = useMemo(() => {
    const list = subscriptions.filter((sub) => {
      if (filter === 'active') return sub.status === 'active';
      if (filter === 'paused') return sub.status === 'paused';
      return true;
    });

    // Sort overdue first, then nearest nextDueDate
    return [...list].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
      return a.nextDueDate.localeCompare(b.nextDueDate);
    });
  }, [subscriptions, filter]);

  const activeMonthlyTotal = useMemo(() => {
    return subscriptions
      .filter((s) => s.status === 'active')
      .reduce((sum, s) => sum + (s.cycle === 'yearly' ? s.amount / 12 : s.amount), 0);
  }, [subscriptions]);

  const renderDueBadge = (sub: Subscription) => {
    if (sub.status === 'paused') {
      return <Badge tone="neutral">موقوف</Badge>;
    }
    const diff = daysBetweenISO(todayISO, sub.nextDueDate);
    if (diff < 0) {
      return <Badge tone="expense">{formatRelativeDate(sub.nextDueDate)}</Badge>;
    }
    if (diff <= 7) {
      return <Badge tone="warning">{formatRelativeDate(sub.nextDueDate)}</Badge>;
    }
    return <Badge tone="neutral">{formatRelativeDate(sub.nextDueDate)}</Badge>;
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <div>
          <h1 className="text-[24px] font-bold text-text leading-[1.3]">الاشتراكات</h1>
          <p className="text-[15px] text-text-secondary mt-0.5">
            الالتزامات المتكررة الشهرية والسنوية
          </p>
        </div>
        <div className="flex items-center gap-3">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              className="hidden md:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-card text-text-secondary hover:text-primary-strong hover:border-primary active:scale-95 transition-all"
            >
              <IconSlot name={theme === 'dark' ? 'theme-light' : 'theme-dark'} size={20} />
            </button>
          )}
          <button
            type="button"
            onClick={onAdd}
            className="w-full md:w-auto min-h-[44px] px-6 py-2.5 text-[15px] font-medium text-primary-on-strong bg-primary-strong rounded-full hover:opacity-90 active:scale-[0.98] inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <IconSlot name="action-add" size={20} />
            <span>إضافة اشتراك</span>
          </button>
        </div>
      </header>

      {/* Summary + Pill Status Tabs */}
      {subscriptions.length > 0 && (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IconChip name="commitment-default" tone="primary" />
            <div>
              <p className="text-[13px] text-text-secondary">المتوسط الشهري للاشتراكات النشطة</p>
              <AmountText value={activeMonthlyTotal} currency={currency} className="text-[20px]" />
            </div>
          </div>

          <div className="flex items-center gap-2" role="tablist" aria-label="تصفية حالة الاشتراكات">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'active', label: 'نشط' },
                { id: 'paused', label: 'موقوف' },
              ] as { id: StatusFilter; label: string }[]
            ).map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[44px] px-4 py-2 text-[15px] font-medium rounded-full border transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-primary-strong text-primary-on-strong border-primary-strong'
                      : 'bg-transparent text-text-secondary border-border hover:text-text hover:border-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {sortedAndFiltered.length === 0 ? (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          {subscriptions.length === 0 ? (
            <EmptyState
              title="لا التزامات بعد"
              hint="أضف اشتراكاتك الدورية لمتابعة مواعيد تجديدها."
              actionLabel="إضافة اشتراك"
              onAction={onAdd}
              iconName="empty-recurring"
            />
          ) : (
            <EmptyState
              title="لا توجد اشتراكات مطابقة"
              hint="غيّر حالة التصفية لعرض جميع الاشتراكات."
              actionLabel="عرض الكل"
              actionVariant="text"
              onAction={() => setFilter('all')}
              iconName="empty-no-results"
            />
          )}
        </section>
      ) : (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          <ul className="divide-y divide-border/70">
            {sortedAndFiltered.map((sub, index) => {
              const isPaused = sub.status === 'paused';
              const diff = daysBetweenISO(todayISO, sub.nextDueDate);
              const isOverdue = !isPaused && diff < 0;
              const prevSub = index > 0 ? sortedAndFiltered[index - 1] : null;
              const prevWasOverdue =
                prevSub && prevSub.status === 'active' && daysBetweenISO(todayISO, prevSub.nextDueDate) < 0;
              const showUpcomingDivider = Boolean(prevWasOverdue && !isOverdue);

              return (
                <li
                  key={sub.id}
                  className={`py-4 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center md:justify-between gap-3 ${
                    showUpcomingDivider ? 'border-t-2 border-border' : ''
                  } ${isPaused ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <IconChip
                      name="commitment-default"
                      tone={isOverdue ? 'expense' : isPaused ? 'neutral' : 'primary'}
                    />
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-text truncate">{sub.name}</p>
                      <p className="text-[13px] text-text-secondary">
                        {sub.cycle === 'monthly' ? 'شهري' : 'سنوي'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
                    <AmountText
                      value={isPaused ? sub.amount : -sub.amount}
                      currency={currency}
                      tone={isPaused ? 'neutral' : 'expense'}
                      forceSign={!isPaused}
                      className="text-[15px]"
                    />

                    {renderDueBadge(sub)}

                    <div className="inline-flex items-center gap-1">
                      {!isPaused && (
                        <button
                          type="button"
                          onClick={() => onMarkPaid(sub)}
                          className="min-h-[44px] px-4 py-1.5 text-[13px] font-medium text-primary-strong border border-primary-strong rounded-full hover:bg-primary-soft active:scale-[0.98] transition-all whitespace-nowrap"
                        >
                          تعليم الدفع
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(sub)}
                        aria-label={`تعديل ${sub.name}`}
                        title="تعديل"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
                      >
                        <IconSlot name="action-edit" size={20} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(sub)}
                        aria-label={`حذف ${sub.name}`}
                        title="حذف"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-expense-text hover:bg-expense-soft transition-colors"
                      >
                        <IconSlot name="action-delete" size={20} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
};
