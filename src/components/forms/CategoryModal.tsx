import React, { useEffect, useRef, useState } from 'react';
import { Category } from '../../types';
import { Modal } from '../ui/Modal';

interface CategoryModalProps {
  isOpen: boolean;
  categories: Category[];
  editingItem: Category | null;
  onClose: () => void;
  onSave: (data: { id?: string; name: string }) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  categories,
  editingItem,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(undefined);
    setName(editingItem ? editingItem.name : '');
  }, [isOpen, editingItem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('أدخل اسم التصنيف');
      nameRef.current?.focus();
      return;
    }

    const duplicate = categories.some(
      (cat) => cat.id !== editingItem?.id && cat.name.trim() === trimmed
    );
    if (duplicate) {
      setError('هذا الاسم مستخدم من قبل');
      nameRef.current?.focus();
      return;
    }

    onSave({ id: editingItem?.id, name: trimmed });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? 'تعديل تصنيف' : 'إضافة تصنيف'}
      maxWidthClass="md:max-w-[440px]"
      initialFocusRef={nameRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="cat-name" className="block text-[13px] font-medium text-text mb-2">
            الاسم <span className="text-text-secondary font-normal">(مطلوب)</span>
          </label>
          <input
            ref={nameRef}
            id="cat-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'cat-name-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-card border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary ${
              error ? 'border-expense' : 'border-border'
            }`}
            placeholder="مثال: تعليم"
          />
          {error && (
            <p id="cat-name-error" role="alert" className="mt-1.5 text-[13px] text-expense-text">
              {error}
            </p>
          )}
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
