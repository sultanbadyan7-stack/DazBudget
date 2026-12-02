import React, { useMemo, useState } from 'react';
import { Category, CurrencyCode, DateFormatPattern, ThemeMode, Transaction, TransactionType } from '../../types';
import { formatDate } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { Badge } from '../ui/Badge';
import { IconSlot } from '../ui/IconSlot';
import { EmptyState } from '../ui/StateViews';

interface TransactionsPageProps {
  type: TransactionType;
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  onAdd: () => void;
  onEdit: (item: Transaction) => void;
  onDelete: (item: Transaction) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

const PAGE_SIZE = 25;

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  type,
  transactions,
  categories,
  currency,
  dateFormat,
  onAdd,
  onEdit,
  onDelete,
  theme = 'light',
  onToggleTheme,
}) => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const isExpense = type === 'expense';
  const pageTitle = isExpense ? 'المصاريف' : 'الدخل';
  const addLabel = isExpense ? 'إضافة مصروف' : 'إضافة دخل';

  const typeTransactions = useMemo(
    () => transactions.filter((t) => t.type === type),
    [transactions, type]
  );

  const activeFilterCount =
    (fromDate ? 1 : 0) + (toDate ? 1 : 0) + (categoryFilter ? 1 : 0);
  const hasActiveFilter = activeFilterCount > 0;

  const filtered = useMemo(() => {
    return typeTransactions
      .filter((tx) => {
        if (fromDate && tx.date < fromDate) return false;
        if (toDate && tx.date > toDate) return false;
        if (categoryFilter && tx.categoryId !== categoryFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        if (cmp !== 0) return cmp;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [typeTransactions, fromDate, toDate, categoryFilter]);

  const totalAmount = useMemo(
    () => filtered.reduce((sum, tx) => sum + tx.amount, 0),
    [filtered]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const clearFilters = () => {
    setFromDate('');
    setToDate('');
    setCategoryFilter('');
    setCurrentPage(1);
  };

  const getCategoryName = (catId: string) =>
    categories.find((c) => c.id === catId)?.name ?? 'أخرى';

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Page Header: transparent, scrolls with page */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <h1 className="text-[24px] font-bold text-text leading-[1.3]">{pageTitle}</h1>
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
            <span>{addLabel}</span>
          </button>
        </div>
      </header>

      {/* Filter Bar Card (existing filters styled cleanly) */}
      <section
        aria-label="تصفية العمليات"
        className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setFilterOpen((p) => !p)}
              aria-expanded={filterOpen}
              className="md:hidden min-h-[44px] px-4 py-2 text-[15px] font-medium text-primary-strong border border-primary-strong rounded-full inline-flex items-center gap-2"
            >
              <IconSlot name="action-filter" size={20} />
              <span>تصفية</span>
              {hasActiveFilter && (
                <span className="px-2 py-0.5 text-[12px] font-semibold bg-primary-soft text-primary-strong rounded-full tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <span className="text-[13px] font-medium text-text-secondary tabular-nums">
              {filtered.length} عملية
            </span>
          </div>

          <div className="flex items-center gap-4">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[44px] px-3 py-1.5 text-[13px] font-medium text-primary-strong hover:bg-primary-soft rounded-full transition-colors whitespace-nowrap"
              >
                مسح التصفية
              </button>
            )}
            <div className="flex items-center gap-2 text-[13px] text-text-secondary">
              <span>المجموع:</span>
              <AmountText
                value={isExpense ? -totalAmount : totalAmount}
                currency={currency}
                tone={type}
                forceSign={totalAmount > 0}
                className="text-[16px]"
              />
            </div>
          </div>
        </div>

        <div className={`${filterOpen ? 'block' : 'hidden'} md:block pt-3 border-t border-border`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor={`${type}-from`} className="block text-[13px] font-medium text-text mb-2">
                من تاريخ
              </label>
              <input
                id={`${type}-from`}
                type="date"
                dir="ltr"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-[15px] text-start bg-card border border-border rounded-[12px] tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor={`${type}-to`} className="block text-[13px] font-medium text-text mb-2">
                إلى تاريخ
              </label>
              <input
                id={`${type}-to`}
                type="date"
                dir="ltr"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-[15px] text-start bg-card border border-border rounded-[12px] tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor={`${type}-cat`} className="block text-[13px] font-medium text-text mb-2">
                التصنيف
              </label>
              <select
                id={`${type}-cat`}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-[15px] bg-card border border-border rounded-[12px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">جميع التصنيفات</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Empty States or Data Table / Mobile Cards */}
      {filtered.length === 0 ? (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          {hasActiveFilter ? (
            <EmptyState
              title="لا توجد عمليات مطابقة"
              hint="جرّب تعديل التاريخ أو التصنيف لعرض النتائج."
              actionLabel="مسح التصفية"
              actionVariant="text"
              onAction={clearFilters}
              iconName="empty-no-results"
            />
          ) : (
            <EmptyState
              title={isExpense ? 'أضف أول عملية للبدء' : 'أضف أول عملية دخل للبدء'}
              hint={isExpense ? 'سجّل مصاريفك اليومية لمتابعة إنفاقك.' : 'سجّل مصادر دخلك لمتابعة رصيدك.'}
              actionLabel={addLabel}
              actionVariant="primary"
              onAction={onAdd}
              iconName={isExpense ? 'empty-transactions' : 'empty-income'}
            />
          )}
        </section>
      ) : (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-background text-[13px] font-medium text-text-secondary">
                  <th className="py-3 px-4 whitespace-nowrap rounded-s-[12px]">التاريخ</th>
                  <th className="py-3 px-4 hidden lg:table-cell">الوصف</th>
                  <th className="py-3 px-4 whitespace-nowrap">التصنيف</th>
                  <th className="py-3 px-4 whitespace-nowrap">المبلغ</th>
                  <th className="py-3 px-4 whitespace-nowrap rounded-e-[12px]">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((tx) => (
                  <tr
                    key={tx.id}
                    className="h-[56px] border-b border-border/60 last:border-b-0 text-[15px] hover:bg-background/60 transition-colors"
                  >
                    <td className="px-4 text-text-secondary tabular-nums whitespace-nowrap">
                      {formatDate(tx.date, dateFormat, { dropCurrentYear: true })}
                    </td>
                    <td className="px-4 text-text hidden lg:table-cell max-w-[280px] truncate">
                      {tx.description || '—'}
                    </td>
                    <td className="px-4 whitespace-nowrap">
                      <Badge tone="neutral">{getCategoryName(tx.categoryId)}</Badge>
                    </td>
                    <td className="px-4 whitespace-nowrap">
                      <AmountText
                        value={isExpense ? -tx.amount : tx.amount}
                        currency={currency}
                        tone={type}
                        forceSign
                        className="text-[15px]"
                      />
                    </td>
                    <td className="px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          aria-label={`تعديل ${tx.description || getCategoryName(tx.categoryId)}`}
                          title="تعديل"
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
                        >
                          <IconSlot name="action-edit" size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx)}
                          aria-label={`حذف ${tx.description || getCategoryName(tx.categoryId)}`}
                          title="حذف"
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-expense-text hover:bg-expense-soft transition-colors"
                        >
                          <IconSlot name="action-delete" size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact Cards (~72px) */}
          <div className="md:hidden divide-y divide-border/70">
            {pageItems.map((tx) => (
              <div key={tx.id} className="min-h-[72px] py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-medium text-text truncate">
                      {tx.description || getCategoryName(tx.categoryId)}
                    </span>
                    <AmountText
                      value={isExpense ? -tx.amount : tx.amount}
                      currency={currency}
                      tone={type}
                      forceSign
                      className="text-[15px] shrink-0"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[13px] text-text-secondary">
                    <span>{getCategoryName(tx.categoryId)}</span>
                    <span className="tabular-nums">
                      {formatDate(tx.date, dateFormat, { dropCurrentYear: true })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(tx)}
                    aria-label={`تعديل ${tx.description || getCategoryName(tx.categoryId)}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
                  >
                    <IconSlot name="action-edit" size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tx)}
                    aria-label={`حذف ${tx.description || getCategoryName(tx.categoryId)}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-expense-text hover:bg-expense-soft transition-colors"
                  >
                    <IconSlot name="action-delete" size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 pt-4 mt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="min-h-[44px] px-5 py-2 text-[15px] font-medium text-primary-strong border border-primary-strong rounded-full hover:bg-primary-soft disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                السابق
              </button>
              <span className="text-[13px] text-text-secondary tabular-nums">
                صفحة {safePage} من {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="min-h-[44px] px-5 py-2 text-[15px] font-medium text-primary-strong border border-primary-strong rounded-full hover:bg-primary-soft disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                التالي
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
