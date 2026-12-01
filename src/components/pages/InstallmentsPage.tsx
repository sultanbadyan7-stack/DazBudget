import React, { useState } from 'react';
import { CurrencyCode, DateFormatPattern, Installment } from '../../types';
import { formatDate } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';

interface InstallmentsPageProps {
  installments: Installment[];
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  onAdd: () => void;
  onEdit: (item: Installment) => void;
  onDelete: (item: Installment) => void;
  onMarkPaymentPaid: (installmentId: string, paymentNumber: number) => void;
}

export const InstallmentsPage: React.FC<InstallmentsPageProps> = ({
  installments,
  currency,
  dateFormat,
  onAdd,
  onEdit,
  onDelete,
  onMarkPaymentPaid,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">الأقساط</h1>
        <button
          type="button"
          onClick={onAdd}
          className="w-full sm:w-auto min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
        >
          إضافة قسط
        </button>
      </div>

      {installments.length === 0 ? (
        <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-8 text-center space-y-4">
          <p className="text-[16px] font-medium text-[#1F2933]">لا توجد أقساط مسجلة</p>
          <p className="text-[14px] text-[#52606D]">
            أضف التزاماتك المقسّطة لمتابعة دفعاتها وتواريخ استحقاقها.
          </p>
          <div>
            <button
              type="button"
              onClick={onAdd}
              className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
            >
              إضافة قسط
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 items-start">
          {installments.map((inst) => {
            const paidCount = inst.payments.filter((p) => p.status === 'paid').length;
            const totalCount = inst.payments.length;
            const progressPct = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;
            const isExpanded = Boolean(expandedIds[inst.id]);

            return (
              <article
                key={inst.id}
                className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6 space-y-4"
              >
                <div className="pb-3 border-b border-[#D9DEE3]">
                  <h2 className="text-[18px] font-bold text-[#1F2933] leading-[1.4]">{inst.name}</h2>
                </div>

                <dl className="space-y-2 text-[14px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#52606D]">المبلغ الكلي</dt>
                    <dd>
                      <AmountText value={inst.totalAmount} currency={currency} className="text-[14px]" />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#52606D]">عدد الأقساط</dt>
                    <dd className="font-medium text-[#1F2933] tabular-nums">{inst.count}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#52606D]">المبلغ الشهري</dt>
                    <dd>
                      <AmountText value={inst.monthlyAmount} currency={currency} className="text-[14px]" />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#52606D]">تاريخ البداية</dt>
                    <dd className="font-medium text-[#1F2933] tabular-nums">
                      {formatDate(inst.startDate, dateFormat)}
                    </dd>
                  </div>
                </dl>

                {/* Textual Progress */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="font-medium text-[#1F2933] tabular-nums">
                      مدفوع {paidCount} من {totalCount}
                    </span>
                    <span className="text-[#52606D] tabular-nums">{progressPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#FAFAF7] border border-[#D9DEE3] rounded-[4px] overflow-hidden">
                    <div
                      className="h-full bg-[#1F4E79]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Expand Payments Button */}
                <div className="pt-2 border-t border-[#D9DEE3] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleExpand(inst.id)}
                    aria-expanded={isExpanded}
                    className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
                  >
                    {isExpanded ? 'إخفاء الدفعات' : 'عرض الدفعات'}
                  </button>

                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(inst)}
                      className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(inst)}
                      className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#B3402F] hover:bg-[#FDF2F0] rounded-[4px] transition-colors"
                    >
                      حذف
                    </button>
                  </div>
                </div>

                {/* Expanded Payments List */}
                {isExpanded && (
                  <div className="pt-3 border-t border-[#D9DEE3]">
                    <ul className="divide-y divide-[#D9DEE3]">
                      {inst.payments.map((payment) => (
                        <li key={payment.number} className="py-2.5 space-y-2 text-[14px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[#1F2933] tabular-nums">
                              الدفعة {payment.number}
                            </span>
                            <span className="text-[#52606D] tabular-nums">
                              {formatDate(payment.dueDate, dateFormat)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-block px-2 py-0.5 text-[12px] font-medium rounded-[4px] border ${
                                payment.status === 'paid'
                                  ? 'text-[#2F7D4F] bg-[#EFF7F2] border-[#CBE5D5]'
                                  : 'text-[#8A5A00] bg-[#FEF9EC] border-[#E9CFA0]'
                              }`}
                            >
                              {payment.status === 'paid' ? 'مدفوعة' : 'متبقية'}
                            </span>
                            {payment.status === 'remaining' && (
                              <button
                                type="button"
                                onClick={() => onMarkPaymentPaid(inst.id, payment.number)}
                                className="min-h-[44px] px-3 py-1.5 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
                              >
                                تعليم كمدفوعة
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
