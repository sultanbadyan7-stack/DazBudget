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
      maxWidthClass="sm:max-w-[420px]"
      initialFocusRef={nameRef}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="cat-name" className="block text-[14px] font-medium text-[#1F2933] mb-1.5">
            الاسم <span className="text-[#52606D] font-normal">(مطلوب)</span>
          </label>
          <input
            ref={nameRef}
            id="cat-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'cat-name-error' : undefined}
            className={`w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border rounded-[4px] focus:outline-none focus:border-[#1F4E79] ${
              error ? 'border-[#B3402F]' : 'border-[#D9DEE3]'
            }`}
            placeholder="مثال: تعليم"
          />
          {error && (
            <p id="cat-name-error" role="alert" className="mt-1 text-[12px] text-[#B3402F]">
              {error}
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
