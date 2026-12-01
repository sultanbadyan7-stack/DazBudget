import React, { useRef } from 'react';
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
      maxWidthClass="sm:max-w-[420px]"
      initialFocusRef={cancelBtnRef}
    >
      <div className="space-y-4">
        <p className="text-[16px] text-[#1F2933] leading-[1.7]">لا يمكن التراجع عن هذا الإجراء.</p>
        {extraMessage && (
          <p className="text-[14px] text-[#52606D] bg-[#FAFAF7] border border-[#D9DEE3] rounded-[4px] p-3 leading-[1.7]">
            {extraMessage}
          </p>
        )}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-[#1F4E79] bg-white border border-[#1F4E79] rounded-[4px] hover:bg-[#EBF2F7] transition-colors whitespace-nowrap"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium text-white bg-[#B3402F] border border-[#B3402F] rounded-[4px] hover:bg-[#933325] transition-colors whitespace-nowrap"
          >
            حذف
          </button>
        </div>
      </div>
    </Modal>
  );
};
