import React, { useState } from 'react';
import { IconSlot } from './IconSlot';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  tone: ToastTone;
  text: string;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  onPauseChange?: (paused: boolean) => void;
}

const TONE_STYLES: Record<
  ToastTone,
  { border: string; iconTone: 'income' | 'expense' | 'warning' | 'primary' }
> = {
  success: { border: 'border-s-4 border-s-income', iconTone: 'income' },
  error: { border: 'border-s-4 border-s-expense', iconTone: 'expense' },
  warning: { border: 'border-s-4 border-s-warning', iconTone: 'warning' },
  info: { border: 'border-s-4 border-s-primary', iconTone: 'primary' },
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
  onPauseChange,
}) => {
  const [hovered, setHovered] = useState(false);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-24 md:bottom-6 inset-x-4 z-50 flex flex-col items-center gap-2 pointer-events-none"
      onMouseEnter={() => {
        setHovered(true);
        onPauseChange?.(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
        onPauseChange?.(false);
      }}
      data-paused={hovered ? 'true' : 'false'}
    >
      {toasts.slice(0, 3).map((toast) => {
        const style = TONE_STYLES[toast.tone];
        return (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`pointer-events-auto w-full max-w-[420px] bg-card border border-border ${style.border} rounded-[16px] px-4 py-3 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none flex items-center justify-between gap-3 animate-toast-in`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <IconSlot name={`toast-${toast.tone}`} size={20} tone={style.iconTone} />
              <span className="text-[15px] font-medium text-text truncate">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="إغلاق التنبيه"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-text-secondary hover:text-text hover:bg-background transition-colors shrink-0"
            >
              <IconSlot name="close" size={20} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
