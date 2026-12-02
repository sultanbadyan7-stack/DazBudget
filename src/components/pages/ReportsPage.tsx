import React, { useMemo, useState } from 'react';
import { AppState, ThemeMode } from '../../types';
import { exportReportToExcel, exportReportToPdf } from '../../utils/exporters';
import {
  formatMonthLabel,
  getMonthKey,
  getTodayISO,
  toISODate,
} from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { BarChartCard, LineChartCard, PieChartCard } from '../ui/Charts';
import { IconChip, IconSlot } from '../ui/IconSlot';
import { EmptyState } from '../ui/StateViews';

interface ReportsPageProps {
  state: AppState;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onQuickAdd?: () => void;
}

type ReportDataType = 'both' | 'expense' | 'income';

export const ReportsPage: React.FC<ReportsPageProps> = ({
  state,
  theme = 'light',
  onToggleTheme,
  onQuickAdd,
}) => {
  const todayISO = getTodayISO();
  const sixMonthsAgoStart = useMemo(() => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    return toISODate(d);
  }, []);

  const [fromDate, setFromDate] = useState(sixMonthsAgoStart);
  const [toDate, setToDate] = useState(todayISO);
  const [categoryId, setCategoryId] = useState('');
  const [dataType, setDataType] = useState<ReportDataType>('both');

  const [exportStatus, setExportStatus] = useState<'idle' | 'pdf' | 'excel'>('idle');
  const [exportNotice, setExportNotice] = useState<{
    type: 'success' | 'error';
    message: string;
    lastFormat?: 'pdf' | 'excel';
  } | null>(null);

  const filtered = useMemo(() => {
    return state.transactions.filter((tx) => {
      if (fromDate && tx.date < fromDate) return false;
      if (toDate && tx.date > toDate) return false;
      if (categoryId && tx.categoryId !== categoryId) return false;
      if (dataType !== 'both' && tx.type !== dataType) return false;
      return true;
    });
  }, [state.transactions, fromDate, toDate, categoryId, dataType]);

  const totalIncome = useMemo(
    () => filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [filtered]
  );

  const totalExpenses = useMemo(
    () => filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [filtered]
  );

  const balance = totalIncome - totalExpenses;

  const pieData = useMemo(() => {
    const expenses = filtered.filter((t) => t.type === 'expense');
    const total = expenses.reduce((s, t) => s + t.amount, 0);
    if (total <= 0) return [];

    const map = new Map<string, number>();
    for (const tx of expenses) {
      map.set(tx.categoryId, (map.get(tx.categoryId) ?? 0) + tx.amount);
    }

    return Array.from(map.entries())
      .map(([catId, value]) => ({
        id: catId,
        label: state.categories.find((c) => c.id === catId)?.name ?? 'أخرى',
        value,
        percentage: (value / total) * 100,
      }))
      .sort((a, b) => b.value - a.value);
  }, [filtered, state.categories]);

  const monthKeysInRange = useMemo(() => {
    const keys = new Set<string>();
    for (const tx of filtered) {
      keys.add(getMonthKey(tx.date));
    }
    return Array.from(keys).sort((a, b) => a.localeCompare(b));
  }, [filtered]);

  const barData = useMemo(() => {
    return monthKeysInRange.map((key) => {
      const mTxs = filtered.filter((t) => getMonthKey(t.date) === key);
      return {
        monthKey: key,
        label: formatMonthLabel(key),
        income: mTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: mTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [monthKeysInRange, filtered]);

  const lineMonthKeys = useMemo(() => {
    const keys = new Set<string>(monthKeysInRange);
    if (!categoryId && dataType === 'both') {
      for (const c of state.savingsContributions ?? []) {
        if (fromDate && c.date < fromDate) continue;
        if (toDate && c.date > toDate) continue;
        keys.add(getMonthKey(c.date));
      }
    }
    return Array.from(keys).sort((a, b) => a.localeCompare(b));
  }, [monthKeysInRange, state.savingsContributions, fromDate, toDate, categoryId, dataType]);

  const lineData = useMemo(() => {
    const contribByMonth = new Map<string, number>();
    if (!categoryId && dataType === 'both') {
      for (const c of state.savingsContributions ?? []) {
        if (fromDate && c.date < fromDate) continue;
        if (toDate && c.date > toDate) continue;
        const mKey = getMonthKey(c.date);
        contribByMonth.set(mKey, (contribByMonth.get(mKey) ?? 0) + c.amount);
      }
    }

    const barByMonth = new Map(barData.map((m) => [m.monthKey, m]));
    let runningBalance = 0;
    return lineMonthKeys.map((key) => {
      const m = barByMonth.get(key);
      const income = m?.income ?? 0;
      const expense = m?.expense ?? 0;
      const netSavingsOut = contribByMonth.get(key) ?? 0;
      runningBalance += income - expense - netSavingsOut;
      return {
        monthKey: key,
        label: m?.label ?? formatMonthLabel(key),
        balance: Math.round(runningBalance * 100) / 100,
      };
    });
  }, [lineMonthKeys, barData, state.savingsContributions, fromDate, toDate, categoryId, dataType]);

  const dataTypeLabel =
    dataType === 'both' ? 'مصاريف ودخل' : dataType === 'expense' ? 'مصاريف فقط' : 'دخل فقط';
  const categoryLabel = categoryId
    ? state.categories.find((c) => c.id === categoryId)?.name ?? 'أخرى'
    : 'جميع التصنيفات';

  const handleExport = async (format: 'pdf' | 'excel') => {
    if (filtered.length === 0 || exportStatus !== 'idle') return;
    setExportNotice(null);
    setExportStatus(format);

    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const payload = {
        transactions: filtered,
        categories: state.categories,
        fromDate: fromDate || 'البداية',
        toDate: toDate || todayISO,
        dataTypeLabel,
        categoryLabel,
        currency: state.settings.currency,
        dateFormat: state.settings.dateFormat,
        totalIncome,
        totalExpenses,
        balance,
      };

      const filename =
        format === 'pdf'
          ? await exportReportToPdf(payload)
          : await exportReportToExcel(payload);

      setExportNotice({
        type: 'success',
        message: `تم تجهيز الملف: ${filename}`,
      });
    } catch {
      setExportNotice({
        type: 'error',
        message: 'تعذر تجهيز الملف للتصدير.',
        lastFormat: format,
      });
    } finally {
      setExportStatus('idle');
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <h1 className="text-[24px] font-bold text-text leading-[1.3]">التقارير والتصدير</h1>
        <div className="flex flex-wrap items-center gap-3">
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
            disabled={filtered.length === 0 || exportStatus !== 'idle'}
            onClick={() => handleExport('pdf')}
            className="min-h-[44px] px-5 py-2 text-[15px] font-medium text-primary-strong bg-transparent border border-primary-strong rounded-full hover:bg-primary-soft disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            {exportStatus === 'pdf' ? (
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-full border-2 border-primary-soft border-t-primary animate-spinner"
              />
            ) : (
              <IconSlot name="action-export" size={20} />
            )}
            <span>{exportStatus === 'pdf' ? 'جارٍ التجهيز' : 'تصدير PDF'}</span>
          </button>
          <button
            type="button"
            disabled={filtered.length === 0 || exportStatus !== 'idle'}
            onClick={() => handleExport('excel')}
            className="min-h-[44px] px-5 py-2 text-[15px] font-medium text-primary-strong bg-transparent border border-primary-strong rounded-full hover:bg-primary-soft disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            {exportStatus === 'excel' ? (
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-full border-2 border-primary-soft border-t-primary animate-spinner"
              />
            ) : (
              <IconSlot name="action-export" size={20} />
            )}
            <span>{exportStatus === 'excel' ? 'جارٍ التجهيز' : 'تصدير Excel'}</span>
          </button>
        </div>
      </header>

      {exportNotice && (
        <div
          role={exportNotice.type === 'error' ? 'alert' : 'status'}
          className={`p-4 rounded-[16px] border text-[15px] flex flex-wrap items-center justify-between gap-2 ${
            exportNotice.type === 'success'
              ? 'bg-income-soft border-income/30 text-income-text'
              : 'bg-expense-soft border-expense/30 text-expense-text'
          }`}
        >
          <span>{exportNotice.message}</span>
          {exportNotice.type === 'error' && exportNotice.lastFormat && (
            <button
              type="button"
              onClick={() => handleExport(exportNotice.lastFormat!)}
              className="min-h-[44px] px-4 py-1.5 text-[14px] font-medium text-expense-text border border-expense rounded-full bg-card"
            >
              أعد المحاولة
            </button>
          )}
        </div>
      )}

      {state.transactions.length === 0 ? (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          <EmptyState
            title="ستظهر تقاريرك هنا بعد إضافة أول عملية"
            hint="ابدأ بتسجيل مصاريفك ودخلك لتظهر الرسوم البيانية والملخصات."
            actionLabel={onQuickAdd ? 'أضف عملية' : undefined}
            onAction={onQuickAdd}
            iconName="empty-reports"
          />
        </section>
      ) : (
        <>
          {/* Scope Card */}
          <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 space-y-4 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-border">
              <h2 className="text-[18px] font-semibold text-text leading-[1.4]">نطاق التقرير</h2>
              <IconSlot name="action-filter" size={20} tone="primary" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="rep-from" className="block text-[13px] font-medium text-text mb-2">
                  من تاريخ
                </label>
                <input
                  id="rep-from"
                  type="date"
                  dir="ltr"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-[15px] text-start bg-card border border-border rounded-[12px] tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor="rep-to" className="block text-[13px] font-medium text-text mb-2">
                  إلى تاريخ
                </label>
                <input
                  id="rep-to"
                  type="date"
                  dir="ltr"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-[15px] text-start bg-card border border-border rounded-[12px] tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor="rep-cat" className="block text-[13px] font-medium text-text mb-2">
                  التصنيف (اختياري)
                </label>
                <select
                  id="rep-cat"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-[15px] bg-card border border-border rounded-[12px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">جميع التصنيفات</option>
                  {state.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="rep-type" className="block text-[13px] font-medium text-text mb-2">
                  نوع البيانات
                </label>
                <select
                  id="rep-type"
                  value={dataType}
                  onChange={(e) => setDataType(e.target.value as ReportDataType)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-[15px] bg-card border border-border rounded-[12px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="both">كلاهما</option>
                  <option value="expense">مصاريف</option>
                  <option value="income">دخل</option>
                </select>
              </div>
            </div>

            {filtered.length === 0 && (
              <p className="text-[13px] text-text-secondary">لا توجد عمليات في هذا النطاق</p>
            )}
          </section>

          {/* Three Summary Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-5">
            <div className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-text-secondary">مجموع الدخل</span>
                <IconChip name="card-income" tone="income" />
              </div>
              <div className="mt-3">
                <AmountText
                  value={totalIncome}
                  currency={state.settings.currency}
                  tone="income"
                  className="text-[28px] font-bold leading-[1.2]"
                />
              </div>
            </div>

            <div className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-text-secondary">مجموع المصاريف</span>
                <IconChip name="card-expenses" tone="expense" />
              </div>
              <div className="mt-3">
                <AmountText
                  value={totalExpenses}
                  currency={state.settings.currency}
                  tone="expense"
                  className="text-[28px] font-bold leading-[1.2]"
                />
              </div>
            </div>

            <div className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-text-secondary">
                  صافي الرصيد ({filtered.length} عملية)
                </span>
                <IconChip name="card-balance" tone="primary" />
              </div>
              <div className="mt-3">
                <AmountText
                  value={balance}
                  currency={state.settings.currency}
                  tone="auto"
                  className="text-[28px] font-bold leading-[1.2]"
                />
              </div>
            </div>
          </section>

          {/* Charts: first two side by side only on wide desktop (xl), stacked otherwise */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
            <BarChartCard
              title="الدخل مقابل المصاريف شهرياً"
              subtitle="حسب النطاق المحدد"
              data={barData}
              currency={state.settings.currency}
            />
            <PieChartCard
              title="توزيع المصاريف"
              subtitle="حسب النطاق المحدد"
              data={pieData}
              currency={state.settings.currency}
              emptyHint={
                dataType === 'income'
                  ? 'اختر مصاريف أو كلاهما لعرض توزيع المصاريف'
                  : 'أضف مصروفاً في هذا النطاق ليظهر التوزيع'
              }
            />
          </div>

          <LineChartCard
            title="تطور الرصيد"
            subtitle="الرصيد التراكمي الشهري ضمن النطاق المحدد"
            data={lineData}
            currency={state.settings.currency}
          />
        </>
      )}
    </div>
  );
};
