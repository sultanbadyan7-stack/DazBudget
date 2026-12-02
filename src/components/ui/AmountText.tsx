import React, { useEffect, useRef, useState } from 'react';
import { CurrencyCode } from '../../types';
import { formatAmountParts } from '../../utils/formatters';

interface AmountTextProps {
  value: number;
  currency: CurrencyCode;
  tone?: 'income' | 'expense' | 'neutral' | 'auto' | 'primary';
  forceSign?: boolean;
  animateOnce?: boolean;
  className?: string;
}

export const AmountText: React.FC<AmountTextProps> = ({
  value,
  currency,
  tone = 'neutral',
  forceSign = false,
  animateOnce = false,
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState<number>(() => (animateOnce ? 0 : value));
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!animateOnce || hasAnimatedRef.current) {
      setDisplayValue(value);
      return;
    }

    hasAnimatedRef.current = true;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || value === 0) {
      setDisplayValue(value);
      return;
    }

    const duration = 550;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(value * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, animateOnce]);

  const { sign, numeric, symbol } = formatAmountParts(displayValue, currency, { forceSign });

  let colorClass = 'text-text';
  if (tone === 'income') {
    colorClass = 'text-income-text';
  } else if (tone === 'expense') {
    colorClass = 'text-expense-text';
  } else if (tone === 'primary') {
    colorClass = 'text-primary-strong';
  } else if (tone === 'auto') {
    colorClass = value < 0 ? 'text-expense-text' : 'text-text';
  }

  return (
    <span className={`inline-flex items-baseline gap-1.5 font-semibold tabular-nums ${colorClass} ${className}`}>
      <span className="num-ltr">{`${sign}${numeric}`}</span>
      <span className="text-[0.72em] font-normal text-text-secondary">{symbol}</span>
    </span>
  );
};
