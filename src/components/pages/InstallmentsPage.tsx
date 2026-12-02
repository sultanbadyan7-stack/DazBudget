import React, { useMemo, useState } from 'react';
import { CurrencyCode, DateFormatPattern, Installment, ThemeMode } from '../../types';
import { daysBetweenISO, formatDate, formatRelativeDate, getTodayISO } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { Badge } from '../ui/Badge';
import { IconChip, IconSlot } from '../ui/IconSlot';
import { EmptyState } from '../ui/StateViews';

interface InstallmentsPageProps {
  installments: Installment[];
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  onAdd: () => void;
  onEdit: (item: Installment) => void;
  onDelete: (item: Installment) => void;
  onMarkPaymentPaid: (installmentId: string, paymentNumber: number) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

export const InstallmentsPage: React.FC<InstallmentsPageProps> = ({
  installments,
  currency,
  dateFormat,
  onAdd,
  onEdit,
  onDelete,
  onMarkPaymentPaid,
  theme = 'light',
  onToggleTheme,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const todayISO = getTodayISO();

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalRemainingAmount = useMemo(() => {
    return installments.reduce((sum, inst) => {
      const remCount = inst.payments.filter((p) => p.status === 'remaining').length;
      return sum + remCount * inst.monthlyAmount;
    }, 0);
  }, [installments]);

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <div>
          <h1 className="text-[24px] font-bold text-text leading-[1.3]">الأقساط</h1>
          <p className="text-[15px] text-text-secondary mt-0.5">
            {installments.length} التزام مقسّط
          </p>
        </div>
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
            <span>إضافة قسط</span>
          </button>
        </div>
      </header>

      {/* Summary Card */}
      {installments.length > 0 && (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IconChip name="commitment-default" tone="primary" />
            <div>
              <p className="text-[13px] text-text-secondary">إجمالي الدفعات المتبقية</p>
              <AmountText value={totalRemainingAmount} currency={currency} className="text-[20px]" />
            </div>
          </div>
          <Badge tone="neutral">{installments.length} التزامات</Badge>
        </section>
      )}

      {installments.length === 0 ? (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          <EmptyState
            title="لا التزامات بعد"
            hint="أضف التزاماتك المقسّطة لمتابعة دفعاتها وتواريخ استحقاقها."
            actionLabel="إضافة قسط"
            onAction={onAdd}
            iconName="empty-recurring"
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
          {installments.map((inst) => {
            const paidCount = inst.payments.filter((p) => p.status === 'paid').length;
            const totalCount = inst.payments.length;
            const progressPct = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;
            const isExpanded = Boolean(expandedIds[inst.id]);
            const nextRemaining = inst.payments.find((p) => p.status === 'remaining');
            const nextDiff = nextRemaining ? daysBetweenISO(todayISO, nextRemaining.dueDate) : null;

            return (
              <article
                key={inst.id}
                className="bg-card border border-border rounded-[16px] p-4 md:p-6 space-y-4 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-center gap-3 min-w-0">
                    <IconChip name="commitment-default" tone="primary" />
                    <h2 className="text-[18px] font-semibold text-text leading-[1.4] truncate">
                      {inst.name}
                    </h2>
                  </div>
                  {nextRemaining && nextDiff !== null && (
                    <Badge
                      tone={nextDiff < 0 ? 'expense' : nextDiff <= 7 ? 'warning' : 'neutral'}
                    >
                      {formatRelativeDate(nextRemaining.dueDate)}
                    </Badge>
                  )}
                </div>

                <dl className="space-y-2.5 text-[15px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[13px] text-text-secondary">المبلغ الكلي</dt>
                    <dd>
                      <AmountText value={inst.totalAmount} currency={currency} className="text-[15px]" />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[13px] text-text-secondary">المبلغ الشهري</dt>
                    <dd>
                      <AmountText value={inst.monthlyAmount} currency={currency} className="text-[15px]" />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[13px] text-text-secondary">تاريخ البداية</dt>
                    <dd className="font-medium text-text tabular-nums">
                      {formatDate(inst.startDate, dateFormat)}
                    </dd>
                  </div>
                </dl>

                {/* Pill-ended Progress Bar */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-text-secondary tabular-nums">
                      مدفوع {paidCount} من {totalCount}
                    </span>
                    <span className="font-semibold text-primary-strong tabular-nums num-ltr">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-background border border-border rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full animate-progress-fill ${
                        paidCount === totalCount ? 'bg-income' : 'bg-primary'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleExpand(inst.id)}
                    aria-expanded={isExpanded}
                    className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-primary-strong border border-primary-strong rounded-full hover:bg-primary-soft active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    {isExpanded ? 'إخفاء الدفعات' : 'عرض الدفعات'}
                  </button>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(inst)}
                      aria-label={`تعديل ${inst.name}`}
                      title="تعديل"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
                    >
                      <IconSlot name="action-edit" size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(inst)}
                      aria-label={`حذف ${inst.name}`}
                      title="حذف"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-expense-text hover:bg-expense-soft transition-colors"
                    >
                      <IconSlot name="action-delete" size={20} />
                    </button>
                  </div>
                </div>

                {/* Expanded Payments List */}
                {isExpanded && (
                  <div className="pt-3 border-t border-border">
                    <ul className="divide-y divide-border/70">
                      {inst.payments.map((payment) => {
                        const diff = daysBetweenISO(todayISO, payment.dueDate);
                        const isOverdue = payment.status === 'remaining' && diff < 0;
                        const isNear = payment.status === 'remaining' && diff >= 0 && diff <= 7;

                        return (
                          <li key={payment.number} className="py-3 space-y-2 text-[15px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-text tabular-nums">
                                الدفعة {payment.number}
                              </span>
                              <span className="text-[13px] text-text-secondary tabular-nums">
                                {formatDate(payment.dueDate, dateFormat, { dropCurrentYear: true })}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <Badge
                                tone={
                                  payment.status === 'paid'
                                    ? 'income'
                                    : isOverdue
                                      ? 'expense'
                                      : isNear
                                        ? 'warning'
                                        : 'neutral'
                                }
                              >
                                {payment.status === 'paid'
                                  ? 'مدفوعة'
                                  : isOverdue || isNear
                                    ? formatRelativeDate(payment.dueDate)
                                    : 'متبقية'}
                              </Badge>

                              {payment.status === 'remaining' && (
                                <button
                                  type="button"
                                  onClick={() => onMarkPaymentPaid(inst.id, payment.number)}
                                  className="min-h-[44px] px-4 py-1.5 text-[13px] font-medium text-primary-strong border border-primary-strong rounded-full hover:bg-primary-soft active:scale-[0.98] transition-all whitespace-nowrap"
                                >
                                  تعليم كمدفوعة
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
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
