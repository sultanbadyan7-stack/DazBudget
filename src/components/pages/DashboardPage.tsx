import React, { useMemo, useState } from 'react';
import { AppState } from '../../types';
import {
  daysBetweenISO,
  formatAmountPlain,
  formatDate,
  formatMonthLabel,
  getMonthKey,
  getPreviousMonthKeys,
  getTodayISO,
} from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { BarChartCard, PieChartCard } from '../ui/Charts';

interface DashboardPageProps {
  state: AppState;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ state }) => {
  const todayISO = getTodayISO();
  const currentMonthKey = getMonthKey(todayISO);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    keys.add(currentMonthKey);
    for (const m of getPreviousMonthKeys(currentMonthKey, 12)) {
      keys.add(m);
    }
    for (const tx of state.transactions) {
      keys.add(getMonthKey(tx.date));
    }
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [state.transactions, currentMonthKey]);

  const upcomingDues = useMemo(() => {
    const items: { id: string; name: string; amount: number; dueDate: string }[] = [];

    for (const inst of state.installments) {
      for (const p of inst.payments) {
        if (p.status === 'remaining') {
          const diff = daysBetweenISO(todayISO, p.dueDate);
          if (diff >= 0 && diff <= 7) {
            items.push({
              id: `${inst.id}_${p.number}`,
              name: `${inst.name} (دفعة ${p.number})`,
              amount: inst.monthlyAmount,
              dueDate: p.dueDate,
            });
          }
        }
      }
    }

    for (const sub of state.subscriptions) {
      if (sub.status === 'active') {
        const diff = daysBetweenISO(todayISO, sub.nextDueDate);
        if (diff >= 0 && diff <= 7) {
          items.push({
            id: sub.id,
            name: sub.name,
            amount: sub.amount,
            dueDate: sub.nextDueDate,
          });
        }
      }
    }

    return items.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [state.installments, state.subscriptions, todayISO]);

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

  const monthBalance = monthIncome - monthExpenses;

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

  const recentTen = useMemo(() => {
    return [...state.transactions]
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        if (cmp !== 0) return cmp;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 10);
  }, [state.transactions]);

  const getCategoryName = (catId: string) =>
    state.categories.find((c) => c.id === catId)?.name ?? 'أخرى';

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header + Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">لوحة المعلومات</h1>
        <div className="flex items-center gap-3">
          <label htmlFor="dashboard-month" className="text-[14px] font-medium text-[#52606D] whitespace-nowrap">
            الشهر
          </label>
          <select
            id="dashboard-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="min-h-[44px] min-w-[180px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
          >
            {monthOptions.map((key) => (
              <option key={key} value={key}>
                {formatMonthLabel(key)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Upcoming Due Alert Banner (visual alert only, no close or remind button) */}
      {upcomingDues.length > 0 && (
        <section
          aria-label="استحقاقات قادمة"
          className="bg-[#FEF9EC] border border-[#E9CFA0] rounded-[8px] p-4 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-3 border-b border-[#E9CFA0]">
            <h2 className="text-[16px] font-bold text-[#8A5A00]">استحقاقات قادمة</h2>
            <p className="text-[12px] text-[#8A5A00]">
              لا تُخصم من الرصيد حتى تُعلَّم مدفوعة
            </p>
          </div>
          <ul className="divide-y divide-[#E9CFA0] mt-2">
            {upcomingDues.map((due) => (
              <li
                key={due.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#8A5A00]"
              >
                <span className="font-medium text-[#1F2933]">{due.name}</span>
                <div className="flex items-center gap-4 tabular-nums">
                  <span>{formatDate(due.dueDate, state.settings.dateFormat)}</span>
                  <span className="font-bold text-[#8A5A00] num-ltr">
                    {formatAmountPlain(due.amount, state.settings.currency)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Three KPI Cards */}
      <section aria-label="الملخص الشهري" className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
        <div className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
          <p className="text-[14px] font-medium text-[#52606D]">الدخل</p>
          <div className="mt-2">
            <AmountText
              value={monthIncome}
              currency={state.settings.currency}
              tone="income"
              className="text-[24px] leading-[1.3]"
            />
          </div>
        </div>

        <div className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
          <p className="text-[14px] font-medium text-[#52606D]">المصاريف</p>
          <div className="mt-2">
            <AmountText
              value={monthExpenses}
              currency={state.settings.currency}
              tone="expense"
              className="text-[24px] leading-[1.3]"
            />
          </div>
        </div>

        <div className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
          <p className="text-[14px] font-medium text-[#52606D]">الرصيد</p>
          <div className="mt-2">
            <AmountText
              value={monthBalance}
              currency={state.settings.currency}
              tone="auto"
              className="text-[28px] leading-[1.3]"
            />
          </div>
        </div>
      </section>

      {/* Pie & Bar Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
        <PieChartCard
          title="توزيع المصاريف حسب التصنيف"
          subtitle={formatMonthLabel(selectedMonth)}
          data={pieData}
          currency={state.settings.currency}
        />
        <BarChartCard
          title="مقارنة الدخل والمصاريف"
          subtitle="آخر ستة أشهر"
          data={sixMonthBarData}
          currency={state.settings.currency}
        />
      </div>

      {/* Last 10 Transactions */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
        <div className="pb-4 border-b border-[#D9DEE3]">
          <h2 className="text-[18px] font-bold text-[#1F2933] leading-[1.4]">آخر عشر عمليات</h2>
        </div>

        {recentTen.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[16px] font-medium text-[#1F2933]">لا توجد عمليات مسجلة بعد</p>
            <p className="text-[14px] text-[#52606D] mt-1">
              ابدأ بإضافة مصروف أو دخل من القائمة لتظهر أحدث العمليات هنا.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden sm:block overflow-x-auto mt-2">
              <table className="w-full text-right border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#D9DEE3] text-[#52606D]">
                    <th className="py-3 px-2 font-medium whitespace-nowrap">التاريخ</th>
                    <th className="py-3 px-2 font-medium whitespace-nowrap">النوع</th>
                    <th className="py-3 px-2 font-medium">الوصف</th>
                    <th className="py-3 px-2 font-medium whitespace-nowrap">التصنيف</th>
                    <th className="py-3 px-2 font-medium whitespace-nowrap">المبلغ</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTen.map((tx) => (
                    <tr key={tx.id} className="border-b border-[#D9DEE3] last:border-b-0">
                      <td className="py-3 px-2 text-[#1F2933] tabular-nums whitespace-nowrap">
                        {formatDate(tx.date, state.settings.dateFormat)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 text-[12px] font-medium rounded-[4px] border ${
                            tx.type === 'income'
                              ? 'text-[#2F7D4F] bg-[#EFF7F2] border-[#CBE5D5]'
                              : 'text-[#B3402F] bg-[#FDF2F0] border-[#F0CFC9]'
                          }`}
                        >
                          {tx.type === 'income' ? 'دخل' : 'مصروف'}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-[#1F2933] max-w-[260px] truncate">
                        {tx.description || '—'}
                      </td>
                      <td className="py-3 px-2 text-[#52606D] whitespace-nowrap">
                        {getCategoryName(tx.categoryId)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <AmountText
                          value={tx.amount}
                          currency={state.settings.currency}
                          tone={tx.type}
                          className="text-[14px]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="sm:hidden divide-y divide-[#D9DEE3] mt-2">
              {recentTen.map((tx) => (
                <div key={tx.id} className="py-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-medium text-[#1F2933] truncate">
                      {tx.description || getCategoryName(tx.categoryId)}
                    </span>
                    <AmountText
                      value={tx.amount}
                      currency={state.settings.currency}
                      tone={tx.type}
                      className="text-[14px] shrink-0"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[#52606D]">
                    <span>
                      {tx.type === 'income' ? 'دخل' : 'مصروف'} · {getCategoryName(tx.categoryId)}
                    </span>
                    <span className="tabular-nums">{formatDate(tx.date, state.settings.dateFormat)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
