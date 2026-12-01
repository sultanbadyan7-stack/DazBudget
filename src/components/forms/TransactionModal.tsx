import React, { useEffect, useRef, useState } from 'react';
import { Category, Transaction, TransactionType } from '../../types';
import { getTodayISO } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface TransactionModalProps {
  isOpen: boolean;
  type: TransactionType;
  categories: Category[];
  editingItem: Transaction | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    type: TransactionType;
    amount: number;
    date: string;
    categoryId: string;
    description: string;
  }) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  type,
  categories,
  editingItem,
  onClose,
  onSave,
}) => {
  const defaultCategoryId =
    categories.find((c) => c.id === 'cat_other')?.id ?? categories[0]?.id ?? '';

  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; date?: string; categoryId?: string }>({});

  const amountRef = useRef<HTMLInputElement | null>(null);
  const dateRef = useRef<HTMLInputElement | null>(null);
  const categoryRef = useRef<HTMLSelectElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingItem) {
      setAmount(String(editingItem.amount));
      setDate(editingItem.date);
      setCategoryId(editingItem.categoryId || defaultCategoryId);
      setDescription(editingItem.description || '');
    } else {
      setAmount('');
      setDate(getTodayISO());
      setCategoryId(defaultCategoryId);
      setDescription('');
    }
  }, [isOpen, editingItem, defaultCategoryId]);

  const title = editingItem
    ? type === 'expense'
      ? 'تعديل مصروف'
      : 'تعديل دخل'
    : type === 'expense'
      ? 'إضافة مصروف'
      : 'إضافة دخل';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { amount?: string; date?: string; categoryId?: string } = {};

    const numAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'أدخل مبلغاً أكبر من صفر';
    }
    if (!date.trim()) {
      nextErrors.date = 'اختر تاريخاً';
    }
    if (!categoryId.trim()) {
      nextErrors.categoryId = 'اختر تصنيفاً';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.amount) {
        amountRef.current?.focus();
      } else if (nextErrors.date) {
        dateRef.current?.focus();
      } else if (nextErrors.categoryId) {
        categoryRef.current?.focus();
      }
      return;
    }

    onSave({
      id: editingItem?.id,
      type,
      amount: Math.round(numAmount * 100) / 100,
      date,
      categoryId,
      description: description.trim(),
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} initialFocusRef={amountRef}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="tx-amount" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            المبلغ <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={amountRef}
            id="tx-amount"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            dir="ltr"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-left bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.amount ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="0.00"
          />
          {errors.amount && (
            <p id="tx-amount-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tx-date" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            التاريخ <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={dateRef}
            id="tx-date"
            type="date"
            dir="ltr"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'tx-date-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] text-right bg-white border rounded-[4px] tabular-nums focus:outline-none focus:border-[#1F4E79] ${
              errors.date ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
          />
          {errors.date && (
            <p id="tx-date-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tx-category" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            التصنيف <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <select
            ref={categoryRef}
            id="tx-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? 'tx-category-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border rounded-[4px] focus:outline-none focus:border-[#1F4E79] ${
              errors.categoryId ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p id="tx-category-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {errors.categoryId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tx-desc" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            الوصف <span className="text-[#52606D] font-normal">(اختياري)</span>
          </label>
          <textarea
            id="tx-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
            placeholder="تفاصيل العملية..."
          />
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
