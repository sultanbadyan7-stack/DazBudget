import React, { useState } from 'react';
import { CurrencyCode, DateFormatPattern, Subscription } from '../../types';
import { formatDate } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';

interface SubscriptionsPageProps {
  subscriptions: Subscription[];
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  onAdd: () => void;
  onEdit: (item: Subscription) => void;
  onDelete: (item: Subscription) => void;
  onMarkPaid: (item: Subscription) => void;
}

type StatusFilter = 'all' | 'active' | 'paused';

export const SubscriptionsPage: React.FC<SubscriptionsPageProps> = ({
  subscriptions,
  currency,
  dateFormat,
  onAdd,
  onEdit,
  onDelete,
  onMarkPaid,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('all');

  const filtered = subscriptions.filter((sub) => {
    if (filter === 'active') return sub.status === 'active';
    if (filter === 'paused') return sub.status === 'paused';
    return true;
  });

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">الاشتراكات</h1>
        <button
          type="button"
          onClick={onAdd}
          className="w-full sm:w-auto min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
        >
          إضافة اشتراك
        </button>
      </div>

      {/* Text Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#D9DEE3] pb-2" role="tablist" aria-label="تصفية حالة الاشتراكات">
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
              className={`min-h-[44px] px-4 py-2 text-[14px] rounded-[4px] transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#EBF2F7] text-[#1F4E79] font-bold border border-[#1F4E79]'
                  : 'text-[#52606D] hover:text-[#1F2933] hover:bg-white border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-8 text-center space-y-4">
          <p className="text-[16px] font-medium text-[#1F2933]">
            {subscriptions.length === 0 ? 'لا توجد اشتراكات مسجلة' : 'لا توجد اشتراكات مطابقة لهذه الحالة'}
          </p>
          <div>
            {subscriptions.length === 0 ? (
              <button
                type="button"
                onClick={onAdd}
                className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
              >
                إضافة اشتراك
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
              >
                عرض الكل
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="bg-white border border-[#D9DEE3] rounded-[8px] overflow-hidden">
          {/* Desktop & Tablet Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-right border-collapse text-[14px]">
              <thead className="sticky top-0 bg-[#FAFAF7] border-b border-[#D9DEE3]">
                <tr className="text-[#52606D]">
                  <th className="py-3.5 px-4 font-medium">الاسم</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">المبلغ</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">الدورة</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">الاستحقاق القادم</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">الحالة</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => {
                  const isPaused = sub.status === 'paused';
                  return (
                    <tr
                      key={sub.id}
                      className={`border-b border-[#D9DEE3] last:border-b-0 hover:bg-[#FAFAF7] ${
                        isPaused ? 'text-[#52606D]' : 'text-[#1F2933]'
                      }`}
                    >
                      <td className="py-3 px-4 font-medium">{sub.name}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <AmountText
                          value={sub.amount}
                          currency={currency}
                          tone={isPaused ? 'neutral' : 'expense'}
                          className={`text-[14px] ${isPaused ? 'text-[#52606D]' : ''}`}
                        />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {sub.cycle === 'monthly' ? 'شهري' : 'سنوي'}
                      </td>
                      <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                        {formatDate(sub.nextDueDate, dateFormat)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 text-[12px] font-medium rounded-[4px] border ${
                            isPaused
                              ? 'text-[#52606D] bg-[#FAFAF7] border-[#D9DEE3]'
                              : 'text-[#2F7D4F] bg-[#EFF7F2] border-[#CBE5D5]'
                          }`}
                        >
                          {isPaused ? 'موقوف' : 'نشط'}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {!isPaused && (
                            <button
                              type="button"
                              onClick={() => onMarkPaid(sub)}
                              className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#2F7D4F] hover:bg-[#EFF7F2] rounded-[4px] transition-colors whitespace-nowrap"
                            >
                              تعليم الدفع
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEdit(sub)}
                            className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors whitespace-nowrap"
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(sub)}
                            className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#B3402F] hover:bg-[#FDF2F0] rounded-[4px] transition-colors whitespace-nowrap"
                          >
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden divide-y divide-[#D9DEE3]">
            {filtered.map((sub) => {
              const isPaused = sub.status === 'paused';
              return (
                <div
                  key={sub.id}
                  className={`p-4 space-y-2.5 ${isPaused ? 'text-[#52606D]' : 'text-[#1F2933]'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[16px] font-medium">{sub.name}</span>
                    <AmountText
                      value={sub.amount}
                      currency={currency}
                      tone={isPaused ? 'neutral' : 'expense'}
                      className={`text-[16px] shrink-0 ${isPaused ? 'text-[#52606D]' : ''}`}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[14px] text-[#52606D]">
                    <span>{sub.cycle === 'monthly' ? 'شهري' : 'سنوي'}</span>
                    <span className="tabular-nums">
                      الاستحقاق: {formatDate(sub.nextDueDate, dateFormat)}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 text-[12px] font-medium rounded-[4px] border ${
                        isPaused
                          ? 'text-[#52606D] bg-[#FAFAF7] border-[#D9DEE3]'
                          : 'text-[#2F7D4F] bg-[#EFF7F2] border-[#CBE5D5]'
                      }`}
                    >
                      {isPaused ? 'موقوف' : 'نشط'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {!isPaused && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(sub)}
                        className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#2F7D4F] border border-[#D9DEE3] rounded-[4px] hover:bg-[#EFF7F2]"
                      >
                        تعليم الدفع
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEdit(sub)}
                      className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] border border-[#D9DEE3] rounded-[4px] hover:bg-[#EBF2F7]"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(sub)}
                      className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#B3402F] border border-[#D9DEE3] rounded-[4px] hover:bg-[#FDF2F0]"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
