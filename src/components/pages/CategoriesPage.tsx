import React from 'react';
import { Category, Transaction } from '../../types';

interface CategoriesPageProps {
  categories: Category[];
  transactions: Transaction[];
  onAdd: () => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category, linkedCount: number) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  transactions,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const defaultCategories = categories.filter((c) => c.isDefault);
  const customCategories = categories.filter((c) => !c.isDefault);

  const countForCategory = (catId: string) =>
    transactions.filter((tx) => tx.categoryId === catId).length;

  const formatOpCount = (count: number) => {
    if (count === 0) return '0 عمليات';
    if (count === 1) return 'عملية واحدة';
    if (count === 2) return 'عمليتان';
    if (count >= 3 && count <= 10) return `${count} عمليات`;
    return `${count} عملية`;
  };

  return (
    <div className="max-w-[640px] space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">التصنيفات</h1>
        <button
          type="button"
          onClick={onAdd}
          className="w-full sm:w-auto min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
        >
          إضافة تصنيف
        </button>
      </div>

      {/* Default Categories */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#1F2933] pb-3 border-b border-[#D9DEE3]">
          التصنيفات الافتراضية
        </h2>
        <ul className="divide-y divide-[#D9DEE3]">
          {defaultCategories.map((cat) => {
            const count = countForCategory(cat.id);
            return (
              <li
                key={cat.id}
                className="py-3.5 flex items-center justify-between gap-4 text-[16px]"
              >
                <span className="font-medium text-[#1F2933]">{cat.name}</span>
                <span className="text-[14px] text-[#52606D] tabular-nums">
                  {formatOpCount(count)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Custom Categories */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#1F2933] pb-3 border-b border-[#D9DEE3]">
          التصنيفات المخصصة
        </h2>

        {customCategories.length === 0 ? (
          <div className="py-6 text-center space-y-3">
            <p className="text-[16px] text-[#52606D]">لا توجد تصنيفات مخصصة بعد</p>
            <button
              type="button"
              onClick={onAdd}
              className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
            >
              إضافة تصنيف
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#D9DEE3]">
            {customCategories.map((cat) => {
              const count = countForCategory(cat.id);
              return (
                <li
                  key={cat.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="text-[16px] font-medium text-[#1F2933]">{cat.name}</span>
                    <span className="text-[14px] text-[#52606D] tabular-nums">
                      {formatOpCount(count)}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(cat)}
                      className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors whitespace-nowrap"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(cat, count)}
                      className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#B3402F] hover:bg-[#FDF2F0] rounded-[4px] transition-colors whitespace-nowrap"
                    >
                      حذف
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
