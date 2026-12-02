import React from 'react';
import { formatMonthLabel, getAdjacentMonthKey } from '../../utils/formatters';
import { IconSlot } from './IconSlot';

interface MonthSelectorProps {
  selectedMonth: string;
  currentMonthKey: string;
  onChange: (monthKey: string) => void;
  className?: string;
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({
  selectedMonth,
  currentMonthKey,
  onChange,
  className = '',
}) => {
  const isCurrentMonth = selectedMonth === currentMonthKey;
  const disableNext = selectedMonth >= currentMonthKey;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <div className="w-full md:w-auto h-[44px] inline-flex items-center justify-between gap-2 bg-card border border-border rounded-full px-2 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        {/* Previous month on the RIGHT (start in RTL) */}
        <button
          type="button"
          onClick={() => onChange(getAdjacentMonthKey(selectedMonth, -1))}
          aria-label="الشهر السابق"
          className="min-h-[36px] min-w-[36px] px-2 inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft active:scale-95 transition-all"
        >
          <IconSlot name="chevron-prev" size={20} />
        </button>

        <span className="text-[15px] font-semibold text-text px-2 whitespace-nowrap tabular-nums">
          {formatMonthLabel(selectedMonth)}
        </span>

        {/* Next month on the LEFT (end in RTL) */}
        <button
          type="button"
          onClick={() => onChange(getAdjacentMonthKey(selectedMonth, 1))}
          disabled={disableNext}
          aria-label="الشهر التالي"
          className="min-h-[36px] min-w-[36px] px-2 inline-flex items-center justify-center rounded-full text-text-secondary hover:text-primary-strong hover:bg-primary-soft active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-all"
        >
          <IconSlot name="chevron-next" size={20} />
        </button>
      </div>

      {!isCurrentMonth && (
        <button
          type="button"
          onClick={() => onChange(currentMonthKey)}
          className="min-h-[44px] px-3 py-1.5 text-[13px] font-medium text-primary-strong hover:bg-primary-soft rounded-full transition-colors whitespace-nowrap"
        >
          الشهر الحالي
        </button>
      )}
    </div>
  );
};
