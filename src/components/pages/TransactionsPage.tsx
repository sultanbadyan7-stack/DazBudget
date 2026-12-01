import React, { useMemo, useState } from 'react';
import { Category, CurrencyCode, DateFormatPattern, Transaction, TransactionType } from '../../types';
import { formatDate } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';

interface TransactionsPageProps {
  type: TransactionType;
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  onAdd: () => void;
  onEdit: (item: Transaction) => void;
  onDelete: (item: Transaction) => void;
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
}) => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const isExpense = type === 'expense';
  const pageTitle = isExpense ? 'المصاريف' : 'الدخل';
  const addLabel = isExpense ? 'إضافة مصروف' : 'إضافة دخل';

  const typeTransactions = useMemo(
    () => transactions.filter((t) => t.type === type),
    [transactions, type]
  );

  const hasActiveFilter = Boolean(fromDate || toDate || categoryFilter);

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
    <div className="space-y-6 lg:space-y-8">
      {/* Page Title & Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">{pageTitle}</h1>
        <button
          type="button"
          onClick={onAdd}
          className="w-full sm:w-auto min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
        >
          {addLabel}
        </button>
      </div>

      {/* Filter Bar (collapsible card on mobile, always open on tablet/desktop) */}
      <section aria-label="تصفية العمليات" className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
        <div className="flex sm:hidden items-center justify-between gap-2">
          <span className="text-[16px] font-bold text-[#1F2933]">الفلتر</span>
          <button
            type="button"
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] whitespace-nowrap"
          >
            {mobileFilterOpen ? 'إخفاء الفلتر' : 'فتح الفلتر'}
          </button>
        </div>

        <div className={`${mobileFilterOpen ? 'block mt-4 pt-4 border-t border-[#D9DEE3]' : 'hidden'} sm:block sm:mt-0 sm:pt-0 sm:border-t-0`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor={`${type}-from`} className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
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
                className="w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border border-[#D9DEE3] rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79]"
              />
            </div>

            <div>
              <label htmlFor={`${type}-to`} className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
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
                className="w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border border-[#D9DEE3] rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79]"
              />
            </div>

            <div>
              <label htmlFor={`${type}-cat`} className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
                التصنيف
              </label>
              <select
                id={`${type}-cat`}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
              >
                <option value="">جميع التصنيفات</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilter}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
              >
                مسح الفلتر
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Summary Line */}
      <div className="bg-white border border-[#D9DEE3] rounded-[8px] px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[14px] text-[#52606D]">
          عدد العمليات: <strong className="text-[#1F2933] tabular-nums">{filtered.length}</strong>
        </span>
        <span className="text-[14px] text-[#52606D] flex items-center gap-2">
          <span>المجموع:</span>
          <AmountText value={totalAmount} currency={currency} tone={type} className="text-[16px]" />
        </span>
      </div>

      {/* Empty States or Data Table / Cards */}
      {filtered.length === 0 ? (
        <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-8 text-center space-y-4">
          <p className="text-[16px] font-medium text-[#1F2933]">
            {hasActiveFilter
              ? 'لا توجد نتائج لهذا الفلتر'
              : isExpense
                ? 'لا توجد مصاريف في هذا النطاق'
                : 'لا توجد عمليات دخل في هذا النطاق'}
          </p>
          <div>
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
              >
                مسح الفلتر
              </button>
            ) : (
              <button
                type="button"
                onClick={onAdd}
                className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
              >
                {addLabel}
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="bg-white border border-[#D9DEE3] rounded-[8px] overflow-hidden">
          {/* Tablet & Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-right border-collapse text-[14px]">
              <thead className="sticky top-0 bg-[#FAFAF7] border-b border-[#D9DEE3]">
                <tr className="text-[#52606D]">
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">التاريخ</th>
                  <th className="py-3.5 px-4 font-medium hidden md:table-cell">الوصف</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">التصنيف</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">المبلغ</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((tx) => (
                  <tr key={tx.id} className="border-b border-[#D9DEE3] last:border-b-0 hover:bg-[#FAFAF7]">
                    <td className="py-3 px-4 text-[#1F2933] tabular-nums whitespace-nowrap">
                      {formatDate(tx.date, dateFormat)}
                    </td>
                    <td className="py-3 px-4 text-[#1F2933] hidden md:table-cell max-w-[280px] truncate">
                      {tx.description || '—'}
                    </td>
                    <td className="py-3 px-4 text-[#52606D] whitespace-nowrap">
                      {getCategoryName(tx.categoryId)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <AmountText value={tx.amount} currency={currency} tone={type} className="text-[14px]" />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors whitespace-nowrap"
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx)}
                          className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#B3402F] hover:bg-[#FDF2F0] rounded-[4px] transition-colors whitespace-nowrap"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="sm:hidden divide-y divide-[#D9DEE3]">
            {pageItems.map((tx) => (
              <div key={tx.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[16px] font-medium text-[#1F2933]">
                    {tx.description || getCategoryName(tx.categoryId)}
                  </span>
                  <AmountText value={tx.amount} currency={currency} tone={type} className="text-[16px] shrink-0" />
                </div>
                <div className="flex items-center justify-between gap-2 text-[14px] text-[#52606D]">
                  <span>{getCategoryName(tx.categoryId)}</span>
                  <span className="tabular-nums">{formatDate(tx.date, dateFormat)}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onEdit(tx)}
                    className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] border border-[#D9DEE3] rounded-[4px] hover:bg-[#EBF2F7]"
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tx)}
                    className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#B3402F] border border-[#D9DEE3] rounded-[4px] hover:bg-[#FDF2F0]"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 px-4 py-3 border-t border-[#D9DEE3] bg-[#FAFAF7]">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] disabled:opacity-45 disabled:pointer-events-none"
              >
                السابق
              </button>
              <span className="text-[14px] text-[#52606D] tabular-nums">
                صفحة {safePage} من {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] disabled:opacity-45 disabled:pointer-events-none"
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
