import React, { useEffect, useRef, useState } from 'react';
import { Installment } from '../../types';
import { getTodayISO } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface InstallmentModalProps {
  isOpen: boolean;
  editingItem: Installment | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    totalAmount: number;
    count: number;
    monthlyAmount: number;
    startDate: string;
  }) => void;
}

export const InstallmentModal: React.FC<InstallmentModalProps> = ({
  isOpen,
  editingItem,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [count, setCount] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [monthlyEditedManually, setMonthlyEditedManually] = useState(false);
  const [startDate, setStartDate] = useState(getTodayISO());
  const [errors, setErrors] = useState<{
    name?: string;
    totalAmount?: string;
    count?: string;
    monthlyAmount?: string;
    startDate?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement | null>(null);
  const totalRef = useRef<HTMLInputElement | null>(null);
  const countRef = useRef<HTMLInputElement | null>(null);
  const monthlyRef = useRef<HTMLInputElement | null>(null);
  const startDateRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingItem) {
      setName(editingItem.name);
      setTotalAmount(String(editingItem.totalAmount));
      setCount(String(editingItem.count));
      setMonthlyAmount(String(editingItem.monthlyAmount));
      setMonthlyEditedManually(true);
      setStartDate(editingItem.startDate);
    } else {
      setName('');
      setTotalAmount('');
      setCount('');
      setMonthlyAmount('');
      setMonthlyEditedManually(false);
      setStartDate(getTodayISO());
    }
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (monthlyEditedManually) return;
    const tot = Number(totalAmount);
    const cnt = Number(count);
    if (tot > 0 && Number.isInteger(cnt) && cnt > 0) {
      setMonthlyAmount(String(Math.round((tot / cnt) * 100) / 100));
    }
  }, [totalAmount, count, monthlyEditedManually]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: {
      name?: string;
      totalAmount?: string;
      count?: string;
      monthlyAmount?: string;
      startDate?: string;
    } = {};

    const numTotal = Number(totalAmount);
    const numCount = Number(count);
    const numMonthly = Number(monthlyAmount);

    if (!name.trim()) {
      nextErrors.name = 'أدخل اسم القسط';
    }
    if (!totalAmount.trim() || Number.isNaN(numTotal) || numTotal <= 0) {
      nextErrors.totalAmount = 'أدخل مبلغاً أكبر من صفر';
    }
    if (!count.trim() || !Number.isInteger(numCount) || numCount <= 0) {
      nextErrors.count = 'عدد الأقساط يجب أن يكون رقماً صحيحاً أكبر من صفر';
    }
    if (!monthlyAmount.trim() || Number.isNaN(numMonthly) || numMonthly <= 0) {
      nextErrors.monthlyAmount = 'أدخل مبلغاً شهرياً أكبر من صفر';
    }
    if (!startDate.trim()) {
      nextErrors.startDate = 'اختر تاريخاً';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.totalAmount) totalRef.current?.focus();
      else if (nextErrors.count) countRef.current?.focus();
      else if (nextErrors.monthlyAmount) monthlyRef.current?.focus();
      else if (nextErrors.startDate) startDateRef.current?.focus();
      return;
    }

    onSave({
      id: editingItem?.id,
      name: name.trim(),
      totalAmount: Math.round(numTotal * 100) / 100,
      count: numCount,
      monthlyAmount: Math.round(numMonthly * 100) / 100,
      startDate,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? 'تعديل قسط' : 'إضافة قسط'}
      initialFocusRef={nameRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="inst-name" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            الاسم <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={nameRef}
            id="inst-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'inst-name-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border rounded-[4px] focus:outline-none focus:border-[#1F4E79] ${
              errors.name ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="مثال: قسط الجهاز"
          />
          {errors.name && (
            <p id="inst-name-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inst-total" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            المبلغ الكلي <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={totalRef}
            id="inst-total"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            dir="ltr"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            aria-invalid={Boolean(errors.totalAmount)}
            aria-describedby={errors.totalAmount ? 'inst-total-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-left bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.totalAmount ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="0.00"
          />
          {errors.totalAmount && (
            <p id="inst-total-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.totalAmount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inst-count" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            عدد الأقساط <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={countRef}
            id="inst-count"
            type="number"
            step="1"
            min="1"
            inputMode="numeric"
            dir="ltr"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            aria-invalid={Boolean(errors.count)}
            aria-describedby={errors.count ? 'inst-count-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-left bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.count ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="12"
          />
          {errors.count && (
            <p id="inst-count-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.count}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inst-monthly" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            المبلغ الشهري <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={monthlyRef}
            id="inst-monthly"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            dir="ltr"
            value={monthlyAmount}
            onChange={(e) => {
              setMonthlyEditedManually(true);
              setMonthlyAmount(e.target.value);
            }}
            aria-invalid={Boolean(errors.monthlyAmount)}
            aria-describedby={errors.monthlyAmount ? 'inst-monthly-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-left bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.monthlyAmount ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="يُقترح تلقائياً ويمكن تعديله"
          />
          {errors.monthlyAmount && (
            <p id="inst-monthly-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.monthlyAmount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inst-start" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            تاريخ البداية <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={startDateRef}
            id="inst-start"
            type="date"
            dir="ltr"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-invalid={Boolean(errors.startDate)}
            aria-describedby={errors.startDate ? 'inst-start-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.startDate ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
          />
          {errors.startDate && (
            <p id="inst-start-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.startDate}
            </p>
          )}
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
