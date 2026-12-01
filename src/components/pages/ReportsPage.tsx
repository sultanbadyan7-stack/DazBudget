import React, { useMemo, useState } from 'react';
import { AppState } from '../../types';
import { exportReportToExcel, exportReportToPdf } from '../../utils/exporters';
import {
  formatMonthLabel,
  getMonthKey,
  getTodayISO,
  toISODate,
} from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { BarChartCard, LineChartCard, PieChartCard } from '../ui/Charts';

interface ReportsPageProps {
  state: AppState;
}

type ReportDataType = 'both' | 'expense' | 'income';

export const ReportsPage: React.FC<ReportsPageProps> = ({ state }) => {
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

  const lineData = useMemo(() => {
    let runningBalance = 0;
    return barData.map((m) => {
      runningBalance += m.income - m.expense;
      return {
        monthKey: m.monthKey,
        label: m.label,
        balance: runningBalance,
      };
    });
  }, [barData]);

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
    <div className="space-y-6 lg:space-y-8">
      <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">التقارير والتصدير</h1>

      {/* Scope Card */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6 space-y-4">
        <h2 className="text-[18px] font-bold text-[#1F2933] pb-3 border-b border-[#D9DEE3]">
          نطاق التقرير
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="rep-from" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
              من تاريخ
            </label>
            <input
              id="rep-from"
              type="date"
              dir="ltr"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border border-[#D9DEE3] rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79]"
            />
          </div>

          <div>
            <label htmlFor="rep-to" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
              إلى تاريخ
            </label>
            <input
              id="rep-to"
              type="date"
              dir="ltr"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border border-[#D9DEE3] rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79]"
            />
          </div>

          <div>
            <label htmlFor="rep-cat" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
              التصنيف (اختياري)
            </label>
            <select
              id="rep-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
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
            <label htmlFor="rep-type" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
              نوع البيانات
            </label>
            <select
              id="rep-type"
              value={dataType}
              onChange={(e) => setDataType(e.target.value as ReportDataType)}
              className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
            >
              <option value="both">كلاهما</option>
              <option value="expense">مصاريف</option>
              <option value="income">دخل</option>
            </select>
          </div>
        </div>
      </section>

      {/* Summary Card */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#1F2933] pb-3 border-b border-[#D9DEE3]">
          ملخص النطاق
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          <div className="space-y-1">
            <p className="text-[14px] text-[#52606D]">مجموع الدخل</p>
            <AmountText value={totalIncome} currency={state.settings.currency} tone="income" className="text-[20px]" />
          </div>
          <div className="space-y-1">
            <p className="text-[14px] text-[#52606D]">مجموع المصاريف</p>
            <AmountText value={totalExpenses} currency={state.settings.currency} tone="expense" className="text-[20px]" />
          </div>
          <div className="space-y-1">
            <p className="text-[14px] text-[#52606D]">الرصيد</p>
            <AmountText value={balance} currency={state.settings.currency} tone="auto" className="text-[20px]" />
          </div>
          <div className="space-y-1">
            <p className="text-[14px] text-[#52606D]">عدد العمليات</p>
            <p className="text-[20px] font-bold text-[#1F2933] tabular-nums">{filtered.length}</p>
          </div>
        </div>
      </section>

      {/* Three Charts: Pie, Bar, Line */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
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
        <BarChartCard
          title="الدخل مقابل المصاريف شهرياً"
          subtitle="حسب النطاق المحدد"
          data={barData}
          currency={state.settings.currency}
        />
      </div>

      <LineChartCard
        title="تطور الرصيد"
        subtitle="الرصيد التراكمي الشهري ضمن النطاق المحدد"
        data={lineData}
        currency={state.settings.currency}
      />

      {/* Export Card */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6 space-y-4">
        <h2 className="text-[18px] font-bold text-[#1F2933] pb-3 border-b border-[#D9DEE3]">
          التصدير
        </h2>

        {exportNotice && (
          <div
            role={exportNotice.type === 'error' ? 'alert' : 'status'}
            className={`p-3 rounded-[4px] border text-[14px] flex flex-wrap items-center justify-between gap-2 ${
              exportNotice.type === 'success'
                ? 'bg-[#EFF7F2] border-[#CBE5D5] text-[#2F7D4F]'
                : 'bg-[#FDF2F0] border-[#F0CFC9] text-[#B3402F]'
            }`}
          >
            <span>{exportNotice.message}</span>
            {exportNotice.type === 'error' && exportNotice.lastFormat && (
              <button
                type="button"
                onClick={() => handleExport(exportNotice.lastFormat!)}
                className="min-h-[44px] px-3 py-1.5 text-[14px] font-medium text-[#B3402F] border border-[#B3402F] rounded-[4px] bg-white hover:bg-[#FDF2F0]"
              >
                إعادة المحاولة
              </button>
            )}
          </div>
        )}

        {filtered.length === 0 && (
          <p className="text-[14px] text-[#52606D]">لا توجد عمليات في هذا النطاق</p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={filtered.length === 0 || exportStatus !== 'idle'}
            onClick={() => handleExport('pdf')}
            className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            {exportStatus === 'pdf' ? 'جارٍ التجهيز' : 'تصدير PDF'}
          </button>
          <button
            type="button"
            disabled={filtered.length === 0 || exportStatus !== 'idle'}
            onClick={() => handleExport('excel')}
            className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            {exportStatus === 'excel' ? 'جارٍ التجهيز' : 'تصدير Excel'}
          </button>
        </div>
      </section>
    </div>
  );
};
