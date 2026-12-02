import React, { useEffect, useRef, useState } from 'react';
import { CurrencyCode, SavingsGoal } from '../../types';
import { formatAmountPlain } from '../../utils/formatters';
import { AmountText } from '../ui/AmountText';
import { Modal } from '../ui/Modal';

interface GoalContributionModalProps {
  isOpen: boolean;
  goal: SavingsGoal | null;
  savedAmount: number;
  availableBalance: number;
  currency: CurrencyCode;
  onClose: () => void;
  onSubmit: (data: { goalId: string; mode: 'add' | 'withdraw'; amount: number }) => void;
}

export const GoalContributionModal: React.FC<GoalContributionModalProps> = ({
  isOpen,
  goal,
  savedAmount,
  availableBalance,
  currency,
  onClose,
  onSubmit,
}) => {
  const [mode, setMode] = useState<'add' | 'withdraw'>('add');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const amountRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode('add');
    setAmount('');
    setError(null);
  }, [isOpen, goal?.id]);

  if (!goal) return null;

  const handleModeChange = (nextMode: 'add' | 'withdraw') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(numAmount) || !Number.isFinite(numAmount) || numAmount <= 0) {
      setError('أدخل مبلغاً صحيحاً');
      amountRef.current?.focus();
      return;
    }

    const rounded = Math.round(numAmount * 100) / 100;

    if (mode === 'add' && rounded > availableBalance) {
      setError('المبلغ أكبر من رصيدك الحالي');
      amountRef.current?.focus();
      return;
    }

    if (mode === 'withdraw' && rounded > savedAmount) {
      setError('المبلغ أكبر من المدخر في هذا الهدف');
      amountRef.current?.focus();
      return;
    }

    onSubmit({
      goalId: goal.id,
      mode,
      amount: rounded,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={goal.name}
      maxWidthClass="md:max-w-[460px]"
      initialFocusRef={amountRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Two pill segments at top */}
        <div
          role="group"
          aria-label="نوع الحركة الادخارية"
          className="grid grid-cols-2 gap-2 p-1 bg-background border border-border rounded-full"
        >
          <button
            type="button"
            onClick={() => handleModeChange('add')}
            aria-pressed={mode === 'add'}
            className={`min-h-[44px] rounded-full text-[15px] font-semibold transition-all ${
              mode === 'add'
                ? 'bg-primary-strong text-primary-on-strong'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            إضافة
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('withdraw')}
            aria-pressed={mode === 'withdraw'}
            className={`min-h-[44px] rounded-full text-[15px] font-semibold transition-all ${
              mode === 'withdraw'
                ? 'bg-primary-strong text-primary-on-strong'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            سحب
          </button>
        </div>

        {/* Amount first and larger */}
        <div>
          <label htmlFor="contrib-amount" className="block text-[13px] font-medium text-text mb-2">
            المبلغ <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={amountRef}
            id="contrib-amount"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            dir="ltr"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'contrib-amount-error' : undefined}
            placeholder="0.00"
            className={`w-full min-h-[54px] px-4 py-3 text-[24px] font-bold text-end bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              error ? 'border-expense' : 'border-border'
            }`}
          />
          {error && (
            <p id="contrib-amount-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {error}
            </p>
          )}
        </div>

        {/* Context summary */}
        <div className="bg-background border border-border rounded-[12px] p-3.5 space-y-2 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary">المدخر حالياً في الهدف</span>
            <AmountText value={savedAmount} currency={currency} tone="primary" className="text-[14px]" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary">الرصيد المتاح</span>
            <span className="font-semibold text-text tabular-nums num-ltr">
              {formatAmountPlain(availableBalance, currency)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border">
          <button
            type="submit"
            className="min-h-[44px] px-6 py-2.5 text-[15px] font-medium text-primary-on-strong bg-primary-strong rounded-full hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            {mode === 'add' ? 'إضافة إلى الهدف' : 'سحب إلى الرصيد'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 text-[15px] font-medium text-text-secondary hover:text-text hover:bg-background rounded-full active:scale-[0.98] transition-all whitespace-nowrap"
          >
            إلغاء
          </button>
        </div>
      </form>
    </Modal>
  );
};
