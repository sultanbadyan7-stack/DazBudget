import React from 'react';
import { CurrencyCode } from '../../types';
import { formatAmountParts } from '../../utils/formatters';

interface AmountTextProps {
  value: number;
  currency: CurrencyCode;
  tone?: 'income' | 'expense' | 'neutral' | 'auto';
  className?: string;
}

export const AmountText: React.FC<AmountTextProps> = ({
  value,
  currency,
  tone = 'neutral',
  className = '',
}) => {
  const { sign, numeric, symbol } = formatAmountParts(value, currency);

  let colorClass = 'text-[#1F2933]';
  if (tone === 'income') {
    colorClass = 'text-[#2F7D4F]';
  } else if (tone === 'expense') {
    colorClass = 'text-[#B3402F]';
  } else if (tone === 'auto') {
    colorClass = value < 0 ? 'text-[#B3402F]' : 'text-[#1F2933]';
  }

  return (
    <span className={`inline-flex items-baseline gap-1.5 font-bold tabular-nums ${colorClass} ${className}`}>
      <span className="num-ltr">{`${sign}${numeric}`}</span>
      <span className="text-[0.8em] font-medium">{symbol}</span>
    </span>
  );
};
