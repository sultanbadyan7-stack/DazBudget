import React, { useMemo } from 'react';
import {
  CurrencyCode,
  DateFormatPattern,
  SavingsContribution,
  SavingsGoal,
  ThemeMode,
} from '../../types';
import { formatDate, formatPercentage } from '../../utils/formatters';
import { sortGoalsForDisplay } from '../../utils/savings';
import { AmountText } from '../ui/AmountText';
import { IconChip, IconSlot } from '../ui/IconSlot';
import { EmptyState } from '../ui/StateViews';

interface GoalsPageProps {
  goals: SavingsGoal[];
  contributions: SavingsContribution[];
  availableBalance: number;
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  justCompletedGoalId?: string | null;
  onCreateGoal: () => void;
  onEditGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (goal: SavingsGoal) => void;
  onContribute: (goal: SavingsGoal) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

export const GoalsPage: React.FC<GoalsPageProps> = ({
  goals,
  contributions,
  availableBalance,
  currency,
  dateFormat,
  justCompletedGoalId = null,
  onCreateGoal,
  onEditGoal,
  onDeleteGoal,
  onContribute,
  theme = 'light',
  onToggleTheme,
}) => {
  const sortedGoals = useMemo(
    () => sortGoalsForDisplay(goals, contributions),
    [goals, contributions]
  );

  const totalSavedAcrossGoals = useMemo(
    () => sortedGoals.reduce((sum, item) => sum + item.savedAmount, 0),
    [sortedGoals]
  );

  const activeGoalsCount = useMemo(
    () => sortedGoals.filter((item) => !item.completed).length,
    [sortedGoals]
  );

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:min-h-[72px]">
        <h1 className="text-[24px] font-bold text-text leading-[1.3]">الادخار والأهداف</h1>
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
            onClick={onCreateGoal}
            className="w-full md:w-auto min-h-[44px] px-6 py-2.5 text-[15px] font-medium text-primary-on-strong bg-primary-strong rounded-full hover:opacity-90 active:scale-[0.98] inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <IconSlot name="action-add" size={20} />
            <span>أنشئ هدفاً</span>
          </button>
        </div>
      </header>

      {sortedGoals.length === 0 ? (
        <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
          <EmptyState
            title="أنشئ هدفك الأول"
            hint="خصّص مبالغ من رصيدك نحو أهدافك المالية وتابع تقدمك خطوة بخطوة."
            actionLabel="أنشئ هدفاً"
            actionVariant="primary"
            onAction={onCreateGoal}
            iconName="empty-goals"
          />
        </section>
      ) : (
        <>
          {/* Summary Card */}
          <section
            aria-label="ملخص الادخار"
            className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <IconChip name="nav-savings" tone="primary" />
                <div>
                  <span className="block text-[13px] font-medium text-text-secondary">
                    إجمالي المدخرات في الأهداف
                  </span>
                  <AmountText
                    value={totalSavedAcrossGoals}
                    currency={currency}
                    tone="primary"
                    className="text-[24px] md:text-[28px] font-bold leading-[1.2] mt-0.5"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-1 text-[13px] text-text-secondary">
                <span className="font-medium text-text tabular-nums">
                  الأهداف النشطة: {activeGoalsCount}
                </span>
                <div className="flex items-center gap-1.5">
                  <span>الرصيد المتاح:</span>
                  <AmountText
                    value={availableBalance}
                    currency={currency}
                    tone={availableBalance < 0 ? 'expense' : 'neutral'}
                    className="text-[13px]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Goals Cards Grid */}
          <section aria-label="قائمة الأهداف">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedGoals.map(({ goal, savedAmount, pct, completed }) => {
                const remaining = Math.max(0, Math.round((goal.targetAmount - savedAmount) * 100) / 100);
                const isCelebrating = justCompletedGoalId === goal.id;

                return (
                  <div
                    key={goal.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onContribute(goal)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onContribute(goal);
                      }
                    }}
                    aria-label={`إدارة مدخرات ${goal.name}`}
                    className={`bg-card border border-border rounded-[16px] p-5 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift cursor-pointer flex flex-col justify-between gap-4 text-start focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                      completed ? 'opacity-80' : ''
                    } ${isCelebrating ? 'animate-goal-celebrate' : ''}`}
                  >
                    <div className="space-y-4">
                      {/* Card Top Row: IconChip + Name on start, Percentage + Edit/Delete on end */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <IconChip
                            name={completed ? 'goal-complete' : 'goal-default'}
                            tone={completed ? 'income' : 'primary'}
                          />
                          <div className="min-w-0">
                            <h2 className="text-[16px] font-semibold text-text leading-[1.4] truncate">
                              {goal.name}
                            </h2>
                            {goal.targetDate && (
                              <p className="text-[12px] text-text-secondary tabular-nums mt-0.5">
                                حتى {formatDate(goal.targetDate, dateFormat)}
                              </p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`text-[18px] font-bold tabular-nums num-ltr shrink-0 pt-1 ${
                            completed ? 'text-income-text' : 'text-primary-strong'
                          }`}
                        >
                          {formatPercentage(pct, 0)}
                        </span>
                      </div>

                      {/* Pill Progress Bar */}
                      <div className="w-full h-2.5 bg-background border border-border rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            completed ? 'bg-income' : 'bg-primary'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {/* Amounts */}
                      <div className="space-y-1.5 text-[14px]">
                        <div className="flex flex-wrap items-baseline gap-1.5 text-text">
                          <span className="text-text-secondary">المدخر</span>
                          <AmountText
                            value={savedAmount}
                            currency={currency}
                            tone={completed ? 'income' : 'primary'}
                            className="text-[15px]"
                          />
                          <span className="text-text-secondary">من</span>
                          <AmountText
                            value={goal.targetAmount}
                            currency={currency}
                            tone="neutral"
                            className="text-[14px]"
                          />
                        </div>

                        {!completed && (
                          <div className="flex items-center gap-1.5 text-[13px] text-text-secondary">
                            <span>المتبقي</span>
                            <AmountText
                              value={remaining}
                              currency={currency}
                              tone="neutral"
                              className="text-[13px]"
                            />
                          </div>
                        )}
                      </div>

                      {/* Milestone / Completed Message */}
                      {completed ? (
                        <p className="text-[13px] font-medium text-income-text bg-income-soft rounded-[10px] px-3 py-1.5">
                          تم تحقيق الهدف، مبروك
                        </p>
                      ) : pct >= 50 ? (
                        <p className="text-[13px] font-medium text-primary-strong bg-primary-soft rounded-[10px] px-3 py-1.5">
                          أنت في منتصف الطريق نحو هدفك
                        </p>
                      ) : null}
                    </div>

                    {/* Footer actions: hint + Edit / Delete buttons */}
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/70">
                      <span className="text-[13px] font-medium text-primary-strong">
                        إضافة أو سحب
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditGoal(goal);
                          }}
                          aria-label={`تعديل ${goal.name}`}
                          title="تعديل"
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft transition-colors"
                        >
                          <IconSlot name="action-edit" size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteGoal(goal);
                          }}
                          aria-label={`حذف ${goal.name}`}
                          title="حذف"
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-expense-text hover:bg-expense-soft transition-colors"
                        >
                          <IconSlot name="action-delete" size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
