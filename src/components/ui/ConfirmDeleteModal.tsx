import React, { useRef } from 'react';
import { IconChip } from './IconSlot';
import { Modal } from './Modal';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  itemName: string;
  extraMessage?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  itemName,
  extraMessage,
  onConfirm,
  onCancel,
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={`حذف ${itemName}؟`}
      maxWidthClass="md:max-w-[400px]"
      initialFocusRef={cancelBtnRef}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <IconChip name="confirm-delete" tone="expense" />
          <p className="text-[15px] text-text leading-[1.6] pt-1.5">
            سيتم حذف هذا العنصر نهائياً، ولا يمكن التراجع عن ذلك.
          </p>
        </div>

        {extraMessage && (
          <p className="text-[13px] text-text-secondary bg-background border border-border rounded-[12px] p-3 leading-[1.6]">
            {extraMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onConfirm}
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
    </Modal>
  );
};
