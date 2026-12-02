import React, { useEffect, useState } from 'react';
import { IconChip } from './IconSlot';

interface EmptyStateProps {
  title: string;
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: 'primary' | 'secondary' | 'text';
  iconName?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  hint,
  actionLabel,
  onAction,
  actionVariant = 'primary',
  iconName = 'empty-transactions',
}) => {
  const btnClass =
    actionVariant === 'primary'
      ? 'text-primary-on-strong bg-primary-strong hover:opacity-90 border border-transparent'
      : actionVariant === 'secondary'
        ? 'text-primary-strong bg-transparent border border-primary-strong hover:bg-primary-soft'
        : 'text-primary-strong bg-transparent border border-transparent hover:bg-primary-soft';

  return (
    <div className="py-10 px-4 flex flex-col items-center justify-center text-center space-y-3">
      <IconChip name={iconName} tone="primary" size="lg" />
      <p className="text-[16px] font-semibold text-text">{title}</p>
      <p className="text-[15px] text-text-secondary max-w-[420px]">{hint}</p>
      {actionLabel && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className={`min-h-[44px] px-6 py-2.5 text-[15px] font-medium rounded-full active:scale-[0.98] transition-all whitespace-nowrap ${btnClass}`}
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

interface LoadingStateProps {
  minHeightClass?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ minHeightClass = 'min-h-[200px]' }) => {
  const [showLabel, setShowLabel] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShowLabel(true), 3000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${minHeightClass} flex flex-col items-center justify-center gap-3`}
    >
      <span
        aria-hidden="true"
        className="w-8 h-8 rounded-full border-2 border-primary-soft border-t-primary animate-spinner motion-reduce:hidden"
      />
      <span aria-hidden="true" className="hidden motion-reduce:inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-primary opacity-75" />
        <span className="w-2 h-2 rounded-full bg-primary opacity-50" />
        <span className="w-2 h-2 rounded-full bg-primary opacity-25" />
      </span>
      <span className={showLabel ? 'text-[13px] text-text-secondary' : 'sr-only'}>
        جارٍ التحميل...
      </span>
    </div>
  );
};

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
  minHeightClass?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'تعذّر تحميل البيانات',
  message = 'تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى',
  onRetry,
  retrying = false,
  minHeightClass = 'min-h-[160px]',
}) => {
  return (
    <div
      role="alert"
      className={`${minHeightClass} flex flex-col items-center justify-center text-center gap-3 p-6`}
    >
      <IconChip name="error-load" tone="expense" size="lg" />
      <p className="text-[16px] font-semibold text-text">{title}</p>
      <p className="text-[15px] text-text-secondary">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="min-h-[44px] px-5 py-2 text-[15px] font-medium text-primary-strong bg-transparent border border-primary-strong rounded-full hover:bg-primary-soft disabled:opacity-50 inline-flex items-center gap-2 transition-colors"
        >
          {retrying && (
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full border-2 border-primary-soft border-t-primary animate-spinner"
            />
          )}
          <span>أعد المحاولة</span>
        </button>
      )}
    </div>
  );
};
