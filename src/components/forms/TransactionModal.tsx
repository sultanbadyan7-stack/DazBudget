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

  const [selectedType, setSelectedType] = useState<TransactionType>(type);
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
      setSelectedType(editingItem.type);
      setAmount(String(editingItem.amount));
      setDate(editingItem.date);
      setCategoryId(editingItem.categoryId || defaultCategoryId);
      setDescription(editingItem.description || '');
    } else {
      setSelectedType(type);
      setAmount('');
      setDate(getTodayISO());
      setCategoryId(defaultCategoryId);
      setDescription('');
    }
  }, [isOpen, type, editingItem, defaultCategoryId]);

  const title = editingItem
    ? selectedType === 'expense'
      ? 'تعديل مصروف'
      : 'تعديل دخل'
    : 'إضافة عملية';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { amount?: string; date?: string; categoryId?: string } = {};

    const numAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'أدخل مبلغاً صحيحاً';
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
      type: selectedType,
      amount: Math.round(numAmount * 100) / 100,
      date,
      categoryId,
      description: description.trim(),
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} initialFocusRef={amountRef}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Type Switch: two adjacent pill segments at the top */}
        <div
          role="group"
          aria-label="نوع العملية"
          className="grid grid-cols-2 gap-2 p-1 bg-background border border-border rounded-full"
        >
          <button
            type="button"
            onClick={() => setSelectedType('expense')}
            aria-pressed={selectedType === 'expense'}
            className={`min-h-[44px] rounded-full text-[15px] font-semibold transition-all ${
              selectedType === 'expense'
                ? 'bg-primary-strong text-primary-on-strong'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            مصروف
          </button>
          <button
            type="button"
            onClick={() => setSelectedType('income')}
            aria-pressed={selectedType === 'income'}
            className={`min-h-[44px] rounded-full text-[15px] font-semibold transition-all ${
              selectedType === 'income'
                ? 'bg-primary-strong text-primary-on-strong'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            دخل
          </button>
        </div>

        {/* Amount first and larger than other fields */}
        <div>
          <label htmlFor="tx-amount" className="block text-[13px] font-medium text-text mb-2">
            المبلغ <span className="text-text-secondary font-normal">(مطلوب)</span>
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
            className={`w-full min-h-[54px] px-4 py-3 text-[24px] font-bold text-end bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.amount ? 'border-expense' : 'border-border'
            }`}
            placeholder="0.00"
          />
          {errors.amount && (
            <p id="tx-amount-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tx-date" className="block text-[13px] font-medium text-text mb-2">
            التاريخ <span className="text-text-secondary font-normal">(مطلوب)</span>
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
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] text-start bg-card border rounded-[12px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.date ? 'border-expense' : 'border-border'
            }`}
          />
          {errors.date && (
            <p id="tx-date-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tx-category" className="block text-[13px] font-medium text-text mb-2">
            التصنيف <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <select
            ref={categoryRef}
            id="tx-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? 'tx-category-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-card border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              errors.categoryId ? 'border-expense' : 'border-border'
            }`}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p id="tx-category-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {errors.categoryId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tx-desc" className="block text-[13px] font-medium text-text mb-2">
            الوصف <span className="text-text-secondary font-normal">(اختياري)</span>
          </label>
          <textarea
            id="tx-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 text-[15px] bg-card border border-border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="تفاصيل العملية..."
          />
        </div>

        {/* Actions: Save (primary fill) on the right (first in RTL), Cancel (text) next to it */}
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
