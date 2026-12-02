import React, { useMemo } from 'react';
import { AppState, PageId, SavingsContribution, ThemeMode, Transaction } from '../../types';
import {
  daysBetweenISO,
  formatAmountPlain,
  formatDate,
  formatMonthLabel,
  formatPercentage,
  formatRelativeDate,
  getMonthKey,
  getPreviousMonthKeys,
  getTodayISO,
} from '../../utils/formatters';
import {
  computeStateAvailableBalance,
  getContributionLabel,
  getTotalSavedInGoals,
  sortGoalsForDisplay,
} from '../../utils/savings';
import { AmountText } from '../ui/AmountText';
import { Badge } from '../ui/Badge';
import { BarChartCard, PieChartCard } from '../ui/Charts';
import { IconChip, IconSlot } from '../ui/IconSlot';
import { MonthSelector } from '../ui/MonthSelector';

interface DashboardPageProps {
  state: AppState;
  selectedMonth?: string;
  onChangeMonth?: (monthKey: string) => void;
  onNavigate?: (page: PageId) => void;
  onQuickAdd?: () => void;
  onCreateGoal?: () => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  selectedMonth: controlledMonth,
  onChangeMonth,
  onNavigate,
  onQuickAdd,
  onCreateGoal,
  theme = 'light',
  onToggleTheme,
}) => {
  const todayISO = getTodayISO();
  const currentMonthKey = getMonthKey(todayISO);
  const [internalMonth, setInternalMonth] = React.useState<string>(currentMonthKey);

  const selectedMonth = controlledMonth ?? internalMonth;
  const handleMonthChange = (nextMonth: string) => {
    if (onChangeMonth) {
      onChangeMonth(nextMonth);
    } else {
      setInternalMonth(nextMonth);
    }
  };

  const upcomingDues = useMemo(() => {
    const items: { id: string; name: string; amount: number; dueDate: string; diffDays: number }[] = [];

    for (const inst of state.installments) {
      for (const p of inst.payments) {
        if (p.status === 'remaining') {
          const diff = daysBetweenISO(todayISO, p.dueDate);
          if (diff <= 14) {
            items.push({
              id: `${inst.id}_${p.number}`,
              name: `${inst.name} (دفعة ${p.number})`,
              amount: inst.monthlyAmount,
              dueDate: p.dueDate,
              diffDays: diff,
            });
          }
        }
      }
    }

    for (const sub of state.subscriptions) {
      if (sub.status === 'active') {
        const diff = daysBetweenISO(todayISO, sub.nextDueDate);
        if (diff <= 14) {
          items.push({
            id: sub.id,
            name: sub.name,
            amount: sub.amount,
            dueDate: sub.nextDueDate,
            diffDays: diff,
          });
        }
      }
    }

    return items.sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
  }, [state.installments, state.subscriptions, todayISO]);

  const availableBalance = useMemo(
    () => computeStateAvailableBalance(state),
    [state]
  );

  const totalSavedInGoals = useMemo(
    () => getTotalSavedInGoals(state.goals ?? [], state.savingsContributions ?? []),
    [state.goals, state.savingsContributions]
  );

  const monthTransactions = useMemo(
    () => state.transactions.filter((tx) => getMonthKey(tx.date) === selectedMonth),
    [state.transactions, selectedMonth]
  );

  const monthIncome = useMemo(
    () =>
      monthTransactions
        .filter((tx) => tx.type === 'income')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [monthTransactions]
  );

  const monthExpenses = useMemo(
    () =>
      monthTransactions
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [monthTransactions]
  );
  const consumptionRatio =
    monthIncome > 0
      ? Math.min(100, Math.round((monthExpenses / monthIncome) * 100))
      : monthExpenses > 0
        ? 100
        : 0;

  const pieData = useMemo(() => {
    const totalsByCat = new Map<string, number>();
    let totalExp = 0;

    for (const tx of monthTransactions) {
      if (tx.type === 'expense') {
        totalExp += tx.amount;
        totalsByCat.set(tx.categoryId, (totalsByCat.get(tx.categoryId) ?? 0) + tx.amount);
      }
    }

    if (totalExp <= 0) return [];

    return Array.from(totalsByCat.entries())
      .map(([catId, value]) => {
        const label = state.categories.find((c) => c.id === catId)?.name ?? 'أخرى';
        return {
          id: catId,
          label,
          value,
          percentage: (value / totalExp) * 100,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [monthTransactions, state.categories]);

  const sixMonthBarData = useMemo(() => {
    const keys = getPreviousMonthKeys(selectedMonth, 6);
    return keys.map((key) => {
      const monthTxs = state.transactions.filter((tx) => getMonthKey(tx.date) === key);
      const income = monthTxs
        .filter((tx) => tx.type === 'income')
        .reduce((sum, tx) => sum + tx.amount, 0);
      const expense = monthTxs
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0);
      return {
        monthKey: key,
        label: formatMonthLabel(key),
        income,
        expense,
      };
    });
  }, [selectedMonth, state.transactions]);

  const recentFive = useMemo(() => {
    type RecentItem =
      | { kind: 'tx'; id: string; date: string; createdAt: string; tx: Transaction }
      | { kind: 'savings'; id: string; date: string; createdAt: string; contribution: SavingsContribution };

    const txItems: RecentItem[] = state.transactions.map((tx) => ({
      kind: 'tx',
      id: `tx_${tx.id}`,
      date: tx.date,
      createdAt: tx.createdAt,
      tx,
    }));

    const savingsItems: RecentItem[] = (state.savingsContributions ?? []).map((contribution) => ({
      kind: 'savings',
      id: `sav_${contribution.id}`,
      date: contribution.date,
      createdAt: contribution.createdAt,
      contribution,
    }));

    return [...txItems, ...savingsItems]
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        if (cmp !== 0) return cmp;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 5);
  }, [state.transactions, state.savingsContributions]);

  const activeGoals = useMemo(() => {
    return sortGoalsForDisplay(state.goals ?? [], state.savingsContributions ?? [])
      .filter((item) => !item.completed)
      .slice(0, 3);
  }, [state.goals, state.savingsContributions]);

  const getCategoryName = (catId: string) =>
    state.categories.find((c) => c.id === catId)?.name ?? 'أخرى';

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Page Header: transparent, scrolls with page, 72px tall on desktop/tablet */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <div>
          <h1 className="text-[24px] font-bold text-text leading-[1.3]">مرحباً بك</h1>
          <p className="text-[15px] text-text-secondary mt-0.5">
            {consumptionRatio <= 80 && monthIncome > 0
              ? 'أنت ضمن الميزانية هذا الشهر'
              : `ملخص ${formatMonthLabel(selectedMonth)}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthSelector
            selectedMonth={selectedMonth}
            currentMonthKey={currentMonthKey}
            onChange={handleMonthChange}
            className="w-full md:w-auto"
          />

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              className="hidden md:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-card text-text-secondary hover:text-primary-strong hover:border-primary active:scale-95 transition-all"
            >
              <IconSlot name={theme === 'dark' ? 'theme-light' : 'theme-dark'} size={20} />
            </button>
          )}

          {onQuickAdd && (
            <button
              type="button"
              onClick={onQuickAdd}
              className="hidden md:inline-flex min-h-[44px] px-6 py-2.5 items-center justify-center gap-2 rounded-full text-[15px] font-medium bg-primary-strong text-primary-on-strong hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <IconSlot name="action-add" size={20} />
              <span>إضافة عملية</span>
            </button>
          )}
        </div>
      </header>

      {/* 2) Four Simple Stat Cards: 4 per row desktop, 2x2 tablet & mobile */}
      <section aria-label="الملخص المالي" className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
        <div className="min-w-0 bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-text-secondary truncate">الرصيد المتاح</span>
              <IconChip name="card-balance" tone="primary" />
            </div>
            <p
              title="بعد خصم ما ادخرته للأهداف"
              className="text-[13px] text-text-secondary truncate mt-1"
            >
              بعد خصم ما ادخرته للأهداف
            </p>
          </div>
          <div className="mt-3">
            <AmountText
              value={availableBalance}
              currency={state.settings.currency}
              tone="neutral"
              animateOnce
              className="text-[22px] sm:text-[28px] md:text-[30px] font-bold leading-[1.2]"
            />
          </div>
        </div>

        <div className="min-w-0 bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-primary shrink-0" />
                <span className="text-[13px] font-medium text-text-secondary truncate">المدخر</span>
              </span>
              <IconChip name="card-saved" tone="primary" />
            </div>
            <p
              title="في أهداف الادخار"
              className="text-[13px] text-text-secondary truncate mt-1"
            >
              في أهداف الادخار
            </p>
          </div>
          <div className="mt-3">
            <AmountText
              value={totalSavedInGoals}
              currency={state.settings.currency}
              tone="neutral"
              animateOnce
              className="text-[22px] sm:text-[28px] md:text-[30px] font-bold leading-[1.2]"
            />
          </div>
        </div>

        <div className="min-w-0 bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-text-secondary truncate">الدخل</span>
              <IconChip name="card-income" tone="income" />
            </div>
            <p
              title="هذا الشهر"
              className="text-[13px] text-text-secondary truncate mt-1"
            >
              هذا الشهر
            </p>
          </div>
          <div className="mt-3">
            <AmountText
              value={monthIncome}
              currency={state.settings.currency}
              tone="neutral"
              animateOnce
              className="text-[22px] sm:text-[28px] md:text-[30px] font-bold leading-[1.2]"
            />
          </div>
        </div>

        <div className="min-w-0 bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-text-secondary truncate">المصاريف</span>
              <IconChip name="card-expenses" tone="expense" />
            </div>
            <p
              title="هذا الشهر"
              className="text-[13px] text-text-secondary truncate mt-1"
            >
              هذا الشهر
            </p>
          </div>
          <div className="mt-3">
            <AmountText
              value={monthExpenses}
              currency={state.settings.currency}
              tone="neutral"
              animateOnce
              className="text-[22px] sm:text-[28px] md:text-[30px] font-bold leading-[1.2]"
            />
          </div>
        </div>
      </section>

      {/* Budget Consumption Status Bar */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">
            نسبة استهلاك الدخل الشهري
          </h2>
          <Badge
            tone={
              consumptionRatio >= 100
                ? 'expense'
                : consumptionRatio >= 75
                  ? 'warning'
                  : 'primary'
            }
          >
            <span className="tabular-nums num-ltr">{formatPercentage(consumptionRatio, 0)}</span>
          </Badge>
        </div>
        <div className="w-full h-3 bg-background border border-border rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full animate-progress-fill transition-all ${
              consumptionRatio >= 100
                ? 'bg-expense'
                : consumptionRatio >= 75
                  ? 'bg-warning'
                  : 'bg-primary'
            }`}
            style={{ width: `${consumptionRatio}%` }}
          />
        </div>
      </section>

      {/* 3 & 4) Charts: side by side only on wide desktop (xl), stacked otherwise */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
        <BarChartCard
          title="مقارنة الدخل والمصاريف"
          subtitle="آخر ستة أشهر"
          data={sixMonthBarData}
          currency={state.settings.currency}
        />
        <PieChartCard
          title="أين ذهبت أموالك؟"
          subtitle={formatMonthLabel(selectedMonth)}
          data={pieData}
          currency={state.settings.currency}
        />
      </div>

      {/* 5) Latest 5 Transactions with "عرض الكل" link */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">أحدث العمليات</h2>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="min-h-[44px] px-3 py-1.5 text-[15px] font-medium text-primary-strong hover:bg-primary-soft rounded-full transition-colors whitespace-nowrap"
            >
              عرض الكل
            </button>
          )}
        </div>

        {recentFive.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
            <IconChip name="empty-transactions" tone="primary" size="lg" />
            <p className="text-[16px] font-semibold text-text">لا توجد عمليات مسجلة بعد</p>
            <p className="text-[15px] text-text-secondary">
              أضف أول عملية لتظهر أحدث تحركاتك المالية هنا.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-x-auto mt-3">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-background text-[13px] font-medium text-text-secondary">
                    <th className="py-3 px-4 whitespace-nowrap rounded-s-[12px]">التاريخ</th>
                    <th className="py-3 px-4">الوصف</th>
                    <th className="py-3 px-4 whitespace-nowrap">التصنيف</th>
                    <th className="py-3 px-4 whitespace-nowrap rounded-e-[12px]">المبلغ</th>
                  </tr>
                </thead>
                <tbody>
                  {recentFive.map((item) => {
                    if (item.kind === 'savings') {
                      const c = item.contribution;
                      return (
                        <tr
                          key={item.id}
                          className="h-[56px] border-b border-border/60 last:border-b-0 text-[15px] hover:bg-background/60 transition-colors"
                        >
                          <td className="px-4 text-text-secondary tabular-nums whitespace-nowrap">
                            {formatDate(c.date, state.settings.dateFormat, { dropCurrentYear: true })}
                          </td>
                          <td className="px-4 text-text max-w-[260px] truncate">
                            {getContributionLabel(c, state.goals ?? [])}
                          </td>
                          <td className="px-4 whitespace-nowrap">
                            <Badge tone="primary">ادخار</Badge>
                          </td>
                          <td className="px-4 whitespace-nowrap">
                            <AmountText
                              value={c.amount >= 0 ? -c.amount : Math.abs(c.amount)}
                              currency={state.settings.currency}
                              tone="primary"
                              forceSign
                              className="text-[15px]"
                            />
                          </td>
                        </tr>
                      );
                    }

                    const tx = item.tx;
                    return (
                      <tr
                        key={item.id}
                        className="h-[56px] border-b border-border/60 last:border-b-0 text-[15px] hover:bg-background/60 transition-colors"
                      >
                        <td className="px-4 text-text-secondary tabular-nums whitespace-nowrap">
                          {formatDate(tx.date, state.settings.dateFormat, { dropCurrentYear: true })}
                        </td>
                        <td className="px-4 text-text max-w-[260px] truncate">
                          {tx.description || '—'}
                        </td>
                        <td className="px-4 whitespace-nowrap">
                          <Badge tone="neutral">{getCategoryName(tx.categoryId)}</Badge>
                        </td>
                        <td className="px-4 whitespace-nowrap">
                          <AmountText
                            value={tx.type === 'expense' ? -tx.amount : tx.amount}
                            currency={state.settings.currency}
                            tone={tx.type}
                            forceSign
                            className="text-[15px]"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Compact Cards */}
            <div className="md:hidden divide-y divide-border/70 mt-2">
              {recentFive.map((item) => {
                if (item.kind === 'savings') {
                  const c = item.contribution;
                  return (
                    <div key={item.id} className="min-h-[72px] py-3 flex flex-col justify-center gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[15px] font-medium text-text truncate">
                          {getContributionLabel(c, state.goals ?? [])}
                        </span>
                        <AmountText
                          value={c.amount >= 0 ? -c.amount : Math.abs(c.amount)}
                          currency={state.settings.currency}
                          tone="primary"
                          forceSign
                          className="text-[15px] shrink-0"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[13px] text-text-secondary">
                        <span>ادخار</span>
                        <span className="tabular-nums">
                          {formatDate(c.date, state.settings.dateFormat, { dropCurrentYear: true })}
                        </span>
                      </div>
                    </div>
                  );
                }

                const tx = item.tx;
                return (
                  <div key={item.id} className="min-h-[72px] py-3 flex flex-col justify-center gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-medium text-text truncate">
                        {tx.description || getCategoryName(tx.categoryId)}
                      </span>
                      <AmountText
                        value={tx.type === 'expense' ? -tx.amount : tx.amount}
                        currency={state.settings.currency}
                        tone={tx.type}
                        forceSign
                        className="text-[15px] shrink-0"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[13px] text-text-secondary">
                      <span>{getCategoryName(tx.categoryId)}</span>
                      <span className="tabular-nums">
                        {formatDate(tx.date, state.settings.dateFormat, { dropCurrentYear: true })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* 6) Upcoming Commitments (3-5) with Dates */}
      <section
        aria-label="الالتزامات القادمة"
        className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none"
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <h2 className="text-[18px] font-semibold text-text leading-[1.4]">الالتزامات القادمة</h2>
            <p className="text-[13px] text-text-secondary mt-0.5">
              لا تُخصم من الرصيد حتى تُعلَّم مدفوعة
            </p>
          </div>
          <IconSlot name="commitment-default" size={20} tone="warning" />
        </div>

        {upcomingDues.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-[15px] text-text-secondary">لا توجد التزامات مستحقة قريباً</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/70 mt-2">
            {upcomingDues.map((due) => {
              const badgeTone =
                due.diffDays < 0 ? 'expense' : due.diffDays <= 7 ? 'warning' : 'neutral';
              const chipTone =
                due.diffDays < 0 ? 'expense' : due.diffDays <= 7 ? 'warning' : 'primary';
              return (
                <li
                  key={due.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-[15px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <IconChip name="commitment-default" tone={chipTone} />
                    <span className="font-medium text-text truncate">{due.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={badgeTone}>{formatRelativeDate(due.dueDate)}</Badge>
                    <span className="font-semibold text-text tabular-nums num-ltr">
                      {formatAmountPlain(due.amount, state.settings.currency)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 7) Goals Progress */}
      <section
        aria-label="تقدم الأهداف"
        className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none"
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">تقدم الأهداف</h2>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="min-h-[44px] px-3 py-1.5 text-[15px] font-medium text-primary-strong hover:bg-primary-soft rounded-full transition-colors whitespace-nowrap"
            >
              عرض الكل
            </button>
          )}
        </div>

        {activeGoals.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
            <p className="text-[15px] text-text-secondary">
              {(state.goals ?? []).length === 0
                ? 'لم تنشئ أي هدف ادخاري بعد.'
                : 'جميع أهدافك الحالية مكتملة.'}
            </p>
            <button
              type="button"
              onClick={() => (onCreateGoal ? onCreateGoal() : onNavigate?.('goals'))}
              className="min-h-[44px] px-5 py-2 text-[15px] font-medium text-primary-strong bg-transparent border border-primary-strong rounded-full hover:bg-primary-soft active:scale-[0.98] transition-all whitespace-nowrap"
            >
              أنشئ هدفاً
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border/70 mt-2">
            {activeGoals.map(({ goal, savedAmount, pct }) => (
              <div key={goal.id} className="py-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <IconChip name="goal-default" tone="primary" />
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-text truncate">{goal.name}</p>
                      <div className="flex flex-wrap items-baseline gap-1 text-[13px] text-text-secondary mt-0.5">
                        <AmountText
                          value={savedAmount}
                          currency={state.settings.currency}
                          tone="primary"
                          className="text-[13px]"
                        />
                        <span>من</span>
                        <AmountText
                          value={goal.targetAmount}
                          currency={state.settings.currency}
                          tone="neutral"
                          className="text-[13px]"
                        />
                      </div>
                    </div>
                  </div>
                  <span className="text-[16px] font-bold text-primary-strong tabular-nums num-ltr shrink-0">
                    {formatPercentage(pct, 0)}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-background border border-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
