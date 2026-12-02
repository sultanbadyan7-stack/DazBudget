import React, { useEffect, useRef, useState } from 'react';
import { CurrencyCode, SavingsGoal } from '../../types';
import { formatAmountPlain } from '../../utils/formatters';
import { IconChip } from '../ui/IconSlot';
import { Modal } from '../ui/Modal';

interface ConfirmDeleteGoalModalProps {
  isOpen: boolean;
  goal: SavingsGoal | null;
  savedAmount: number;
  currency: CurrencyCode;
  onCancel: () => void;
  onConfirm: (restoreToBalance: boolean) => void;
}

export const ConfirmDeleteGoalModal: React.FC<ConfirmDeleteGoalModalProps> = ({
  isOpen,
  goal,
  savedAmount,
  currency,
  onCancel,
  onConfirm,
}) => {
  const hasSavedMoney = savedAmount > 0;
  const [step, setStep] = useState<'choice' | 'confirm'>(hasSavedMoney ? 'choice' : 'confirm');
  const [restoreToBalance, setRestoreToBalance] = useState(true);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setRestoreToBalance(true);
    setStep(savedAmount > 0 ? 'choice' : 'confirm');
  }, [isOpen, savedAmount, goal?.id]);

  useEffect(() => {
    if (isOpen && step === 'confirm') {
      const t = window.setTimeout(() => {
        cancelBtnRef.current?.focus();
      }, 10);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, step]);

  if (!goal) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={`حذف ${goal.name}؟`}
      maxWidthClass="md:max-w-[440px]"
      initialFocusRef={step === 'confirm' ? cancelBtnRef : undefined}
    >
      {step === 'choice' ? (
        <div className="space-y-4">
          <p className="text-[15px] text-text leading-[1.6]">
            يوجد مبلغ مدخر قدره{' '}
            <span className="font-semibold tabular-nums num-ltr">
              {formatAmountPlain(savedAmount, currency)}
            </span>{' '}
            في هذا الهدف. ماذا تريد أن تفعل به؟
          </p>

          <div role="radiogroup" aria-label="مصير المبلغ المدخر" className="space-y-2.5">
            <label
              className={`flex items-start gap-3 p-3.5 rounded-[12px] border cursor-pointer transition-colors ${
                restoreToBalance
                  ? 'border-primary-strong bg-primary-soft/60'
                  : 'border-border bg-card hover:bg-background'
              }`}
            >
              <input
                type="radio"
                name="delete-goal-balance-choice"
                checked={restoreToBalance}
                onChange={() => setRestoreToBalance(true)}
                className="mt-1 accent-[var(--color-primary-strong)]"
              />
              <div className="space-y-0.5">
                <span className="block text-[15px] font-semibold text-text">
                  إعادة المبلغ إلى رصيدي
                </span>
                <span className="block text-[13px] text-text-secondary">
                  يُسجَّل استرجاع للمبلغ ليعود إلى رصيدك الحالي المتاح.
                </span>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3.5 rounded-[12px] border cursor-pointer transition-colors ${
                !restoreToBalance
                  ? 'border-primary-strong bg-primary-soft/60'
                  : 'border-border bg-card hover:bg-background'
              }`}
            >
              <input
                type="radio"
                name="delete-goal-balance-choice"
                checked={!restoreToBalance}
                onChange={() => setRestoreToBalance(false)}
                className="mt-1 accent-[var(--color-primary-strong)]"
              />
              <div className="space-y-0.5">
                <span className="block text-[15px] font-semibold text-text">
                  الاحتفاظ به خارج الرصيد
                </span>
                <span className="block text-[13px] text-text-secondary">
                  يبقى المبلغ مخصوماً من رصيدك الحالي.
                </span>
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep('confirm')}
              className="min-h-[44px] px-6 py-2.5 text-[15px] font-medium text-primary-on-strong bg-primary-strong rounded-full hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              متابعة
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-5 py-2.5 text-[15px] font-medium text-text-secondary hover:text-text hover:bg-background rounded-full active:scale-[0.98] transition-all whitespace-nowrap"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <IconChip name="confirm-delete" tone="expense" />
            <p className="text-[15px] text-text leading-[1.6] pt-1.5">
              سيتم حذف هذا الهدف نهائياً، ولا يمكن التراجع عن ذلك.
            </p>
          </div>

          {hasSavedMoney && (
            <p className="text-[13px] text-text-secondary bg-background border border-border rounded-[12px] p-3 leading-[1.6]">
              {restoreToBalance
                ? `سيتم إعادة ${formatAmountPlain(savedAmount, currency)} إلى رصيدك الحالي.`
                : `سيبقى مبلغ ${formatAmountPlain(savedAmount, currency)} محفوظاً خارج رصيدك الحالي.`}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onConfirm(hasSavedMoney ? restoreToBalance : false)}
              className="min-h-[44px] px-6 py-2.5 text-[15px] font-medium text-white bg-expense-text rounded-full hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              حذف
            </button>
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-5 py-2.5 text-[15px] font-medium text-text-secondary hover:text-text hover:bg-background rounded-full active:scale-[0.98] transition-all whitespace-nowrap"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
