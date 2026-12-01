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
      nextErrors.amount = 'أدخل مبلغاً أكبر من صفر';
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
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="sub-name" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            الاسم <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={nameRef}
            id="sub-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'sub-name-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border rounded-[4px] focus:outline-none focus:border-[#1F4E79] ${
              errors.name ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="مثال: اشتراك الإنترنت"
          />
          {errors.name && (
            <p id="sub-name-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="sub-amount" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            المبلغ <span className="text-[#52606D] font-normal">(مطلوب)</span>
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
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-left bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.amount ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="0.00"
          />
          {errors.amount && (
            <p id="sub-amount-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="sub-cycle" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            الدورة <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <select
            id="sub-cycle"
            value={cycle}
            onChange={(e) => setCycle(e.target.value as BillingCycle)}
            className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
          >
            <option value="monthly">شهري</option>
            <option value="yearly">سنوي</option>
          </select>
        </div>

        <div>
          <label htmlFor="sub-due" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            تاريخ الاستحقاق القادم <span className="text-[#52606D] font-normal">(مطلوب)</span>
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
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.nextDueDate ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
          />
          {errors.nextDueDate && (
            <p id="sub-due-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.nextDueDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="sub-status" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            الحالة
          </label>
          <select
            id="sub-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
            className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
          >
            <option value="active">نشط</option>
            <option value="paused">موقوف</option>
          </select>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-[#D9DEE3]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 text-[14px] font-medium text-white bg-[#1F4E79] border border-[#1F4E79] rounded-[4px] hover:bg-[#173B5C] transition-colors whitespace-nowrap"
          >
            حفظ
          </button>
        </div>
      </form>
    </Modal>
  );
};
