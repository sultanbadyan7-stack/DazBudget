import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CurrencyCode } from '../../types';
import { formatAmountPlain, formatNumber, formatPercentage } from '../../utils/formatters';
import { IconChip, IconSlot } from './IconSlot';

export const PIE_PALETTE = [
  'var(--color-primary)',
  'var(--color-income)',
  'var(--color-chart-peach)',
  'var(--color-warning)',
  'var(--color-purple)',
];

const OTHER_COLOR = 'var(--color-chart-other)';

export interface PieDatum {
  id: string;
  label: string;
  value: number;
  percentage: number;
}

interface PieChartCardProps {
  title: string;
  subtitle?: string;
  data: PieDatum[];
  currency: CurrencyCode;
  emptyHint?: string;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return isMobile;
}

function formatAxisCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `${sign}${Math.round(abs)}`;
}

function shortenMonthLabel(label: string): string {
  const parts = label.split(' ');
  return parts[0] || label;
}

export const PieChartCard: React.FC<PieChartCardProps> = ({
  title,
  subtitle,
  data,
  currency,
  emptyHint = 'أضف مصروفاً ليظهر التوزيع',
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const total = data.reduce((acc, item) => acc + item.value, 0);

  // Max 5 colors per chart; group the rest under "أخرى"
  const groupedData = useMemo(() => {
    if (data.length <= 5) {
      return data.map((item, idx) => ({
        ...item,
        color:
          item.label === 'أخرى'
            ? OTHER_COLOR
            : PIE_PALETTE[idx % PIE_PALETTE.length],
      }));
    }

    const topFour = data.slice(0, 4).map((item, idx) => ({
      ...item,
      color: PIE_PALETTE[idx],
    }));
    const rest = data.slice(4);
    const restValue = rest.reduce((s, r) => s + r.value, 0);
    const restPct = total > 0 ? (restValue / total) * 100 : 0;

    return [
      ...topFour,
      {
        id: 'grouped_other',
        label: 'أخرى',
        value: restValue,
        percentage: restPct,
        color: OTHER_COLOR,
      },
    ];
  }, [data, total]);

  const activeItem = groupedData.find((d) => d.id === selectedId) ?? null;

  const textAlternative = useMemo(() => {
    if (groupedData.length === 0) return `${title}: لا توجد بيانات`;
    return `${title}: ${groupedData
      .map((d) => `${d.label} ${formatPercentage(d.percentage, 1)}`)
      .join('، ')}`;
  }, [title, groupedData]);

  return (
    <section
      aria-label={textAlternative}
      className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none h-full flex flex-col card-hover-lift"
    >
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
        <div>
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">{title}</h2>
          {subtitle && <p className="text-[13px] text-text-secondary mt-0.5">{subtitle}</p>}
        </div>
        <IconSlot name="chart-pie" size={20} tone="primary" />
      </div>

      {groupedData.length === 0 || total <= 0 ? (
        <div className="min-h-[230px] md:min-h-[280px] flex flex-col items-center justify-center text-center px-4 py-6 gap-3">
          <IconChip name="empty-reports" tone="primary" size="lg" />
          <p className="text-[15px] font-medium text-text">لا توجد بيانات لعرضها</p>
          <p className="text-[13px] text-text-secondary">{emptyHint}</p>
        </div>
      ) : (
        <div className="pt-4 flex-1 flex flex-col justify-between gap-4">
          <div className="flex flex-col md:flex-row items-center gap-5">
            <div className="relative w-full md:w-[52%] h-[220px] md:h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={groupedData}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="85%"
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={!reducedMotion}
                    animationDuration={650}
                    onClick={(entry) => {
                      const clickedId = (entry as unknown as PieDatum)?.id;
                      if (clickedId) {
                        setSelectedId((prev) => (prev === clickedId ? null : clickedId));
                      }
                    }}
                  >
                    {groupedData.map((entry) => {
                      const isSelected = selectedId === entry.id;
                      return (
                        <Cell
                          key={entry.id}
                          fill={entry.color}
                          opacity={selectedId && !isSelected ? 0.45 : 1}
                          className="cursor-pointer outline-none"
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0].payload as PieDatum;
                      return (
                        <div className="bg-text text-card text-[13px] rounded-[12px] px-3 py-2 shadow-sm">
                          <div className="font-semibold">{item.label}</div>
                          <div className="tabular-nums mt-0.5">
                            {formatAmountPlain(item.value, currency)} ({formatPercentage(item.percentage, 1)})
                          </div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                <span className="text-[13px] text-text-secondary">الإجمالي</span>
                <span className="text-[18px] font-bold text-text tabular-nums num-ltr mt-0.5">
                  {formatNumber(total, 0)}
                </span>
              </div>
            </div>

            <div className="w-full md:w-[48%] space-y-1.5">
              {groupedData.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(isSelected ? null : item.id)}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-[12px] border text-start transition-colors ${
                      isSelected
                        ? 'bg-primary-soft border-primary/40'
                        : 'bg-transparent border-transparent hover:bg-background'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-[15px] font-medium text-text truncate">
                        {item.label}
                      </span>
                    </span>
                    <span className="text-[13px] text-text-secondary tabular-nums num-ltr shrink-0">
                      {formatPercentage(item.percentage, 1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeItem && (
            <div
              className="px-4 py-2.5 bg-background border border-border rounded-[12px] text-[15px] text-text flex items-center justify-between gap-2"
              aria-live="polite"
            >
              <span className="font-semibold">{activeItem.label}</span>
              <span className="font-semibold tabular-nums">
                {formatAmountPlain(activeItem.value, currency)} ({formatPercentage(activeItem.percentage, 1)})
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export interface MonthlyBarDatum {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
}

interface BarChartCardProps {
  title: string;
  subtitle?: string;
  data: MonthlyBarDatum[];
  currency: CurrencyCode;
  emptyHint?: string;
}

export const BarChartCard: React.FC<BarChartCardProps> = ({
  title,
  subtitle,
  data,
  currency,
  emptyHint = 'أضف عمليات دخل أو مصاريف لتظهر المقارنة الشهرية',
}) => {
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const visibleData = isMobile && data.length > 4 ? data.slice(-4) : data;
  const hasData = visibleData.some((d) => d.income > 0 || d.expense > 0);

  const textAlternative = useMemo(() => {
    if (!hasData) return `${title}: لا توجد بيانات`;
    return `${title}: ${visibleData
      .map(
        (d) =>
          `${d.label} دخل ${formatAmountPlain(d.income, currency)} مصاريف ${formatAmountPlain(d.expense, currency)}`
      )
      .join('؛ ')}`;
  }, [hasData, title, visibleData, currency]);

  return (
    <section
      aria-label={textAlternative}
      className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none h-full flex flex-col card-hover-lift"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-border">
        <div>
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">{title}</h2>
          {subtitle && <p className="text-[13px] text-text-secondary mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          {hasData && (
            <div className="flex items-center gap-3 text-[13px] text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-income" aria-hidden="true" />
                <span>الدخل</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-expense" aria-hidden="true" />
                <span>المصاريف</span>
              </span>
            </div>
          )}
          <IconSlot name="chart-bar" size={20} tone="primary" />
        </div>
      </div>

      {!hasData ? (
        <div className="min-h-[230px] md:min-h-[280px] flex flex-col items-center justify-center text-center px-4 py-6 gap-3">
          <IconChip name="empty-reports" tone="primary" size="lg" />
          <p className="text-[15px] font-medium text-text">لا توجد بيانات لعرضها</p>
          <p className="text-[13px] text-text-secondary">{emptyHint}</p>
        </div>
      ) : (
        <div className="pt-4 flex-1 flex flex-col justify-between gap-4">
          <div className="h-[230px] md:h-[270px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={visibleData.map((d) => ({ ...d, shortLabel: shortenMonthLabel(d.label) }))}
                margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
                barGap={8}
                barCategoryGap="24%"
              >
                <CartesianGrid stroke="var(--color-border)" strokeOpacity={0.6} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  reversed
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 13 }}
                  axisLine={{ stroke: 'var(--color-border)' }}
                  tickLine={false}
                />
                <YAxis
                  orientation="right"
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 13 }}
                  tickFormatter={formatAxisCompact}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-background)', opacity: 0.7 }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const row = payload[0].payload as MonthlyBarDatum;
                    return (
                      <div dir="rtl" className="bg-text text-card text-[13px] rounded-[12px] px-3.5 py-2.5 space-y-1 shadow-sm">
                        <div className="font-semibold">{row.label}</div>
                        <div className="tabular-nums">الدخل: {formatAmountPlain(row.income, currency)}</div>
                        <div className="tabular-nums">المصاريف: {formatAmountPlain(row.expense, currency)}</div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="income"
                  name="الدخل"
                  fill="var(--color-income)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={26}
                  isAnimationActive={!reducedMotion}
                  animationDuration={700}
                />
                <Bar
                  dataKey="expense"
                  name="المصاريف"
                  fill="var(--color-expense)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={26}
                  isAnimationActive={!reducedMotion}
                  animationDuration={700}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Text summary beside/below chart so meaning never depends on color alone */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t border-border text-[13px]">
            {visibleData.slice(-3).map((item) => (
              <div key={item.monthKey} className="bg-background rounded-[12px] px-3 py-2 space-y-0.5">
                <div className="font-medium text-text-secondary">{item.label}</div>
                <div className="flex items-center justify-between gap-2 tabular-nums">
                  <span className="text-income-text font-semibold num-ltr">
                    +{formatNumber(item.income, 0)}
                  </span>
                  <span className="text-expense-text font-semibold num-ltr">
                    −{formatNumber(item.expense, 0)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export interface BalanceLineDatum {
  monthKey: string;
  label: string;
  balance: number;
}

interface LineChartCardProps {
  title: string;
  subtitle?: string;
  data: BalanceLineDatum[];
  currency: CurrencyCode;
}

export const LineChartCard: React.FC<LineChartCardProps> = ({
  title,
  subtitle,
  data,
  currency,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const hasData = data.length > 0;

  const textAlternative = useMemo(() => {
    if (!hasData) return `${title}: لا توجد بيانات`;
    return `${title}: ${data
      .map((d) => `${d.label} ${formatAmountPlain(d.balance, currency)}`)
      .join('؛ ')}`;
  }, [hasData, title, data, currency]);

  return (
    <section
      aria-label={textAlternative}
      className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none card-hover-lift"
    >
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
        <div>
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">{title}</h2>
          {subtitle && <p className="text-[13px] text-text-secondary mt-0.5">{subtitle}</p>}
        </div>
        <IconSlot name="chart-line" size={20} tone="primary" />
      </div>

      {!hasData ? (
        <div className="min-h-[230px] md:min-h-[280px] flex flex-col items-center justify-center text-center px-4 py-6 gap-3">
          <IconChip name="empty-reports" tone="primary" size="lg" />
          <p className="text-[15px] font-medium text-text">لا توجد بيانات لعرضها</p>
          <p className="text-[13px] text-text-secondary">اختر نطاقاً يحتوي على عمليات ليظهر تطور الرصيد</p>
        </div>
      ) : (
        <div className="pt-4 space-y-4">
          <div className="h-[230px] md:h-[280px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.map((d) => ({ ...d, shortLabel: shortenMonthLabel(d.label) }))}
                margin={{ top: 10, right: 12, left: 12, bottom: 0 }}
              >
                <CartesianGrid stroke="var(--color-border)" strokeOpacity={0.6} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  reversed
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 13 }}
                  axisLine={{ stroke: 'var(--color-border)' }}
                  tickLine={false}
                />
                <YAxis
                  orientation="right"
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 13 }}
                  tickFormatter={formatAxisCompact}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                />
                <ReferenceLine y={0} stroke="var(--color-text-secondary)" strokeDasharray="4 4" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const row = payload[0].payload as BalanceLineDatum;
                    return (
                      <div dir="rtl" className="bg-text text-card text-[13px] rounded-[12px] px-3.5 py-2.5 space-y-1 shadow-sm">
                        <div className="font-semibold">{row.label}</div>
                        <div className="tabular-nums">
                          الرصيد: {formatAmountPlain(row.balance, currency)}
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  fill="var(--color-primary)"
                  fillOpacity={0.12}
                  dot={{ r: 4, fill: 'var(--color-primary)', stroke: 'var(--color-card)', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: 'var(--color-primary-strong)', stroke: 'var(--color-card)', strokeWidth: 2 }}
                  isAnimationActive={!reducedMotion}
                  animationDuration={750}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-border text-[13px]">
            {data.map((pt) => (
              <div key={pt.monthKey} className="bg-background rounded-[12px] px-3 py-1.5 flex items-center gap-2">
                <span className="text-text-secondary">{pt.label}:</span>
                <span
                  className={`font-semibold tabular-nums num-ltr ${
                    pt.balance < 0 ? 'text-expense-text' : 'text-text'
                  }`}
                >
                  {formatAmountPlain(pt.balance, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
