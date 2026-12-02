import React from 'react';
import { Category, ThemeMode, Transaction } from '../../types';
import { Badge } from '../ui/Badge';
import { getCategoryIconSlotName, IconChip, IconSlot } from '../ui/IconSlot';
import { EmptyState } from '../ui/StateViews';

interface CategoriesPageProps {
  categories: Category[];
  transactions: Transaction[];
  onAdd: () => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category, linkedCount: number) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  transactions,
  onAdd,
  onEdit,
  onDelete,
  theme = 'light',
  onToggleTheme,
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
    <div className="max-w-[720px] space-y-6 md:space-y-8">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <h1 className="text-[24px] font-bold text-text leading-[1.3]">التصنيفات</h1>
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
            <span>إضافة تصنيف</span>
          </button>
        </div>
      </header>

      {/* Default Categories */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">التصنيفات الافتراضية</h2>
          <IconSlot name="category:category-default" size={20} tone="primary" />
        </div>
        <ul className="divide-y divide-border/70">
          {defaultCategories.map((cat) => {
            const count = countForCategory(cat.id);
            return (
              <li
                key={cat.id}
                className="min-h-[56px] py-2 flex items-center justify-between gap-4 text-[15px]"
              >
                <div className="flex items-center gap-3">
                  <IconChip name={getCategoryIconSlotName(cat)} tone="primary" />
                  <span className="font-medium text-text">{cat.name}</span>
                </div>
                <Badge tone="neutral">
                  <span className="tabular-nums">{formatOpCount(count)}</span>
                </Badge>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Custom Categories */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">التصنيفات المخصصة</h2>
          <IconSlot name="category:category-default" size={20} tone="primary" />
        </div>

        {customCategories.length === 0 ? (
          <EmptyState
            title="لا توجد تصنيفات مخصصة بعد"
            hint="أضف تصنيفات تناسب أسلوب إنفاقك الخاص."
            actionLabel="إضافة تصنيف"
            actionVariant="secondary"
            onAction={onAdd}
            iconName="category:category-default"
          />
        ) : (
          <ul className="divide-y divide-border/70">
            {customCategories.map((cat) => {
              const count = countForCategory(cat.id);
              return (
                <li
                  key={cat.id}
                  className="min-h-[56px] py-2 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <IconChip name={getCategoryIconSlotName(cat)} tone="primary" />
                    <span className="text-[15px] font-medium text-text">{cat.name}</span>
                    <Badge tone="neutral">
                      <span className="tabular-nums">{formatOpCount(count)}</span>
                    </Badge>
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(cat)}
                      aria-label={`تعديل ${cat.name}`}
                      title="تعديل"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
                    >
                      <IconSlot name="action-edit" size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(cat, count)}
                      aria-label={`حذف ${cat.name}`}
                      title="حذف"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-expense-text hover:bg-expense-soft transition-colors"
                    >
                      <IconSlot name="action-delete" size={20} />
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
