import React, { useEffect, useRef, useState } from 'react';
import { CurrencyCode, SavingsGoal } from '../../types';
import { formatAmountPlain } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface GoalModalProps {
  isOpen: boolean;
  editingItem: SavingsGoal | null;
  availableBalance: number;
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    targetAmount: number;
    targetDate?: string;
    startingAmount?: number;
  }) => void;
}

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  editingItem,
  availableBalance,
  currency,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [startingAmount, setStartingAmount] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    targetAmount?: string;
    startingAmount?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement | null>(null);
  const targetAmountRef = useRef<HTMLInputElement | null>(null);
  const startingAmountRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingItem) {
      setName(editingItem.name);
      setTargetAmount(String(editingItem.targetAmount));
      setTargetDate(editingItem.targetDate ?? '');
      setStartingAmount('');
    } else {
      setName('');
      setTargetAmount('');
      setTargetDate('');
      setStartingAmount('');
    }
  }, [isOpen, editingItem]);

  const title = editingItem ? 'تعديل الهدف' : 'إنشاء هدف ادخاري';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: {
      name?: string;
      targetAmount?: string;
      startingAmount?: string;
    } = {};

    const trimmedName = name.trim();
    if (!trimmedName) {
      nextErrors.name = 'أدخل اسم الهدف';
    }

    const numTarget = Number(targetAmount);
    if (!targetAmount.trim() || Number.isNaN(numTarget) || !Number.isFinite(numTarget) || numTarget <= 0) {
      nextErrors.targetAmount = 'أدخل مبلغاً صحيحاً';
    }

    let roundedStart: number | undefined;
    if (!editingItem && startingAmount.trim() !== '') {
      const numStart = Number(startingAmount);
      if (Number.isNaN(numStart) || !Number.isFinite(numStart) || numStart < 0) {
        nextErrors.startingAmount = 'أدخل مبلغاً صحيحاً';
      } else {
        const cleanStart = Math.round(numStart * 100) / 100;
        if (cleanStart > 0 && cleanStart > availableBalance) {
          nextErrors.startingAmount = 'المبلغ أكبر من رصيدك الحالي';
        } else if (cleanStart > 0) {
          roundedStart = cleanStart;
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.targetAmount) {
        targetAmountRef.current?.focus();
      } else if (nextErrors.startingAmount) {
        startingAmountRef.current?.focus();
      }
      return;
    }

    onSave({
      id: editingItem?.id,
      name: trimmedName,
      targetAmount: Math.round(numTarget * 100) / 100,
      targetDate: targetDate.trim() ? targetDate.trim() : undefined,
      startingAmount: roundedStart,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} initialFocusRef={nameRef}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="goal-name" className="block text-[13px] font-medium text-text mb-2">
            اسم الهدف <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={nameRef}
            id="goal-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'goal-name-error' : undefined}
            placeholder="مثال: صندوق الطوارئ، سيارة، سفر..."
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-card border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.name ? 'border-expense' : 'border-border'
            }`}
          />
          {errors.name && (
            <p id="goal-name-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="goal-target" className="block text-[13px] font-medium text-text mb-2">
            المبلغ المستهدف <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={targetAmountRef}
            id="goal-target"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            dir="ltr"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            aria-invalid={Boolean(errors.targetAmount)}
            aria-describedby={errors.targetAmount ? 'goal-target-error' : undefined}
            placeholder="0.00"
            className={`w-full min-h-[48px] px-4 py-2.5 text-[18px] font-semibold text-end bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.targetAmount ? 'border-expense' : 'border-border'
            }`}
          />
          {errors.targetAmount && (
            <p id="goal-target-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.targetAmount}
            </p>
          )}
        </div>

        {!editingItem && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label htmlFor="goal-start" className="block text-[13px] font-medium text-text">
                مبلغ ابتدائي <span className="text-text-secondary font-normal">(اختياري)</span>
              </label>
              <span className="text-[12px] text-text-secondary tabular-nums num-ltr">
                المتاح: {formatAmountPlain(availableBalance, currency)}
              </span>
            </div>
            <input
              ref={startingAmountRef}
              id="goal-start"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              dir="ltr"
              value={startingAmount}
              onChange={(e) => setStartingAmount(e.target.value)}
              aria-invalid={Boolean(errors.startingAmount)}
              aria-describedby={errors.startingAmount ? 'goal-start-error' : undefined}
              placeholder="0.00"
              className={`w-full min-h-[44px] px-4 py-2.5 text-[16px] font-medium text-end bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                errors.startingAmount ? 'border-expense' : 'border-border'
              }`}
            />
            {errors.startingAmount ? (
              <p id="goal-start-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
                {errors.startingAmount}
              </p>
            ) : (
              <p className="mt-1.5 text-[12px] text-text-secondary">
                يُخصم المبلغ الابتدائي من رصيدك الحالي عند الإنشاء.
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="goal-date" className="block text-[13px] font-medium text-text mb-2">
            تاريخ مستهدف <span className="text-text-secondary font-normal">(اختياري)</span>
          </label>
          <input
            id="goal-date"
            type="date"
            dir="ltr"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] text-start bg-card border border-border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border">
          <button
            type="submit"
            className="min-h-[44px] px-6 py-2.5 text-[15px] font-medium text-primary-on-strong bg-primary-strong rounded-full hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            حفظ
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
