import React from 'react';

export type BadgeTone = 'neutral' | 'primary' | 'income' | 'expense' | 'warning';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-background text-text-secondary border-border',
  primary: 'bg-primary-soft text-primary-strong border-primary/20',
  income: 'bg-income-soft text-income-text border-income/20',
  expense: 'bg-expense-soft text-expense-text border-expense/20',
  warning: 'bg-warning-soft text-warning-text border-warning/25',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 text-[13px] font-medium rounded-full border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
