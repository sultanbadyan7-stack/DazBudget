import React, { useEffect, useRef, useState } from 'react';
import { BillingCycle, Subscription, SubscriptionStatus } from '../../types';
import { getTodayISO } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface SubscriptionModalProps {
  isOpen: boolean;
  editingItem: Subscription | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    amount: number;
    cycle: BillingCycle;
    nextDueDate: string;
    status: SubscriptionStatus;
  }) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  editingItem,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [nextDueDate, setNextDueDate] = useState(getTodayISO());
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [errors, setErrors] = useState<{
    name?: string;
    amount?: string;
    nextDueDate?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement | null>(null);
  const amountRef = useRef<HTMLInputElement | null>(null);
  const dueDateRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingItem) {
      setName(editingItem.name);
      setAmount(String(editingItem.amount));
      setCycle(editingItem.cycle);
      setNextDueDate(editingItem.nextDueDate);
      setStatus(editingItem.status);
    } else {
      setName('');
      setAmount('');
      setCycle('monthly');
      setNextDueDate(getTodayISO());
      setStatus('active');
    }
  }, [isOpen, editingItem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; amount?: string; nextDueDate?: string } = {};
    const numAmount = Number(amount);

    if (!name.trim()) {
      nextErrors.name = 'أدخل اسم الاشتراك';
    }
    if (!amount.trim() || Number.isNaN(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'أدخل مبلغاً صحيحاً';
    }
    if (!nextDueDate.trim()) {
      nextErrors.nextDueDate = 'اختر تاريخاً';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.amount) amountRef.current?.focus();
      else if (nextErrors.nextDueDate) dueDateRef.current?.focus();
      return;
    }

    onSave({
      id: editingItem?.id,
      name: name.trim(),
      amount: Math.round(numAmount * 100) / 100,
      cycle,
      nextDueDate,
      status,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? 'تعديل اشتراك' : 'إضافة اشتراك'}
      initialFocusRef={nameRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="sub-name" className="block text-[13px] font-medium text-text mb-2">
            الاسم <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={nameRef}
            id="sub-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'sub-name-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-card border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.name ? 'border-expense' : 'border-border'
            }`}
            placeholder="مثال: اشتراك الإنترنت"
          />
          {errors.name && (
            <p id="sub-name-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="sub-amount" className="block text-[13px] font-medium text-text mb-2">
            المبلغ <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={amountRef}
            id="sub-amount"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            dir="ltr"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'sub-amount-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] text-end bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.amount ? 'border-expense' : 'border-border'
            }`}
            placeholder="0.00"
          />
          {errors.amount && (
            <p id="sub-amount-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="sub-cycle" className="block text-[13px] font-medium text-text mb-2">
            الدورة <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <select
            id="sub-cycle"
            value={cycle}
            onChange={(e) => setCycle(e.target.value as BillingCycle)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-card border border-border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="monthly">شهري</option>
            <option value="yearly">سنوي</option>
          </select>
        </div>

        <div>
          <label htmlFor="sub-due" className="block text-[13px] font-medium text-text mb-2">
            تاريخ الاستحقاق القادم <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={dueDateRef}
            id="sub-due"
            type="date"
            dir="ltr"
            value={nextDueDate}
            onChange={(e) => setNextDueDate(e.target.value)}
            aria-invalid={Boolean(errors.nextDueDate)}
            aria-describedby={errors.nextDueDate ? 'sub-due-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] text-start bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.nextDueDate ? 'border-expense' : 'border-border'
            }`}
          />
          {errors.nextDueDate && (
            <p id="sub-due-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.nextDueDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="sub-status" className="block text-[13px] font-medium text-text mb-2">
            الحالة
          </label>
          <select
            id="sub-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-card border border-border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="active">نشط</option>
            <option value="paused">موقوف</option>
          </select>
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
