import React, { useState } from 'react';
import { CurrencyCode } from '../../types';
import { formatAmountPlain, formatNumber } from '../../utils/formatters';

export const PIE_PALETTE = [
  '#1F4E79',
  '#2F7D4F',
  '#8A5A00',
  '#52606D',
  '#3B7A9E',
  '#6B8E6E',
];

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

export const PieChartCard: React.FC<PieChartCardProps> = ({
  title,
  subtitle,
  data,
  currency,
  emptyHint = 'أضف مصروفاً ليظهر التوزيع',
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showTable, setShowTable] = useState(false);

  const total = data.reduce((acc, item) => acc + item.value, 0);
  const activeItem = data.find((d) => d.id === selectedId) ?? null;

  // Build SVG arc paths
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 86;
  const innerRadius = 46;

  let currentAngle = -Math.PI / 2;
  const slices = data.map((item, idx) => {
    const ratio = total > 0 ? item.value / total : 0;
    const sweep = ratio * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    currentAngle = endAngle;

    const color = PIE_PALETTE[idx % PIE_PALETTE.length];

    if (data.length === 1) {
      return {
        ...item,
        color,
        isFullCircle: true,
        d: '',
      };
    }

    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);

    const ix1 = cx + innerRadius * Math.cos(endAngle);
    const iy1 = cy + innerRadius * Math.sin(endAngle);
    const ix2 = cx + innerRadius * Math.cos(startAngle);
    const iy2 = cy + innerRadius * Math.sin(startAngle);

    const largeArcFlag = sweep > Math.PI ? 1 : 0;
    const d = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${ix2} ${iy2}`,
      'Z',
    ].join(' ');

    return {
      ...item,
      color,
      isFullCircle: false,
      d,
    };
  });

  return (
    <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#D9DEE3]">
        <div>
          <h2 className="text-[18px] font-bold text-[#1F2933] leading-[1.4]">{title}</h2>
          {subtitle && <p className="text-[12px] text-[#52606D] mt-0.5">{subtitle}</p>}
        </div>
        {data.length > 0 && (
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors whitespace-nowrap"
          >
            {showTable ? 'إخفاء جدول القيم' : 'عرض جدول القيم'}
          </button>
        )}
      </div>

      {data.length === 0 || total <= 0 ? (
        <div className="h-[280px] lg:h-[320px] flex flex-col items-center justify-center text-center px-4">
          <p className="text-[16px] font-medium text-[#1F2933]">لا توجد بيانات لعرضها</p>
          <p className="text-[14px] text-[#52606D] mt-1">{emptyHint}</p>
        </div>
      ) : (
        <div className="pt-4">
          <div className="h-[280px] lg:h-[320px] flex flex-col items-center justify-center">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-[210px] h-[210px] sm:w-[240px] sm:h-[240px]"
              role="img"
              aria-label={title}
            >
              {slices.map((slice) => {
                const isSelected = selectedId === slice.id;
                if (slice.isFullCircle) {
                  return (
                    <g
                      key={slice.id}
                      onClick={() => setSelectedId(isSelected ? null : slice.id)}
                      className="cursor-pointer"
                    >
                      <circle cx={cx} cy={cy} r={radius} fill={slice.color} />
                      <circle cx={cx} cy={cy} r={innerRadius} fill="#FFFFFF" />
                    </g>
                  );
                }
                return (
                  <path
                    key={slice.id}
                    d={slice.d}
                    fill={slice.color}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? 3 : 1.5}
                    opacity={selectedId && !isSelected ? 0.45 : 1}
                    onClick={() => setSelectedId(isSelected ? null : slice.id)}
                    className="cursor-pointer transition-opacity duration-150"
                  />
                );
              })}
              <text
                x={cx}
                y={cy - 8}
                textAnchor="middle"
                className="fill-[#52606D] text-[11px] font-medium"
              >
                الإجمالي
              </text>
              <text
                x={cx}
                y={cy + 12}
                textAnchor="middle"
                className="fill-[#1F2933] text-[13px] font-bold tabular-nums"
              >
                {formatNumber(total, 0)}
              </text>
            </svg>
          </div>

          {activeItem && (
            <div
              className="mb-4 p-3 bg-[#FAFAF7] border border-[#D9DEE3] rounded-[4px] text-[14px] text-[#1F2933] flex flex-wrap items-center justify-between gap-2"
              aria-live="polite"
            >
              <span className="font-bold">{activeItem.label}</span>
              <span className="tabular-nums">
                {formatAmountPlain(activeItem.value, currency)} ({formatNumber(activeItem.percentage, 1)}%)
              </span>
            </div>
          )}

          {/* Textual legend with category, amount, and percentage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#D9DEE3]">
            {slices.map((slice) => {
              const isSelected = selectedId === slice.id;
              return (
                <button
                  key={slice.id}
                  type="button"
                  onClick={() => setSelectedId(isSelected ? null : slice.id)}
                  className={`min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-[4px] border text-right transition-colors ${
                    isSelected
                      ? 'bg-[#EBF2F7] border-[#1F4E79]'
                      : 'bg-white border-transparent hover:bg-[#FAFAF7]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-[2px] shrink-0"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="text-[14px] font-medium text-[#1F2933] truncate">
                      {slice.label}
                    </span>
                  </span>
                  <span className="text-[14px] text-[#52606D] tabular-nums whitespace-nowrap shrink-0">
                    <span className="num-ltr">{formatNumber(slice.percentage, 1)}%</span>
                    <span className="mx-1.5 text-[#D9DEE3]">|</span>
                    <span className="num-ltr text-[#1F2933] font-medium">
                      {formatAmountPlain(slice.value, currency)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {showTable && (
            <div className="mt-4 pt-4 border-t border-[#D9DEE3] overflow-x-auto">
              <table className="w-full text-right border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#D9DEE3] text-[#52606D]">
                    <th className="py-2 font-medium">التصنيف</th>
                    <th className="py-2 font-medium">المبلغ</th>
                    <th className="py-2 font-medium">النسبة</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row) => (
                    <tr key={row.id} className="border-b border-[#D9DEE3] last:border-b-0">
                      <td className="py-2 text-[#1F2933]">{row.label}</td>
                      <td className="py-2 text-[#1F2933] tabular-nums">
                        <span className="num-ltr">{formatAmountPlain(row.value, currency)}</span>
                      </td>
                      <td className="py-2 text-[#52606D] tabular-nums">
                        <span className="num-ltr">{formatNumber(row.percentage, 1)}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [showTable, setShowTable] = useState(false);

  const hasData = data.some((d) => d.income > 0 || d.expense > 0);
  const maxVal = Math.max(100, ...data.flatMap((d) => [d.income, d.expense]));
  const selectedItem = data.find((d) => d.monthKey === selectedKey) ?? null;

  const chartHeight = 220;
  const paddingTop = 20;
  const paddingBottom = 42;
  const paddingLeft = 16;
  const paddingRight = 56;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  const groupWidth = Math.max(76, Math.min(112, 540 / Math.max(1, data.length)));
  const svgWidth = Math.max(460, paddingLeft + paddingRight + data.length * groupWidth);

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    value: maxVal * ratio,
    y: paddingTop + plotHeight - ratio * plotHeight,
  }));

  return (
    <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#D9DEE3]">
        <div>
          <h2 className="text-[18px] font-bold text-[#1F2933] leading-[1.4]">{title}</h2>
          {subtitle && <p className="text-[12px] text-[#52606D] mt-0.5">{subtitle}</p>}
        </div>
        {hasData && (
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors whitespace-nowrap"
          >
            {showTable ? 'إخفاء جدول القيم' : 'عرض جدول القيم'}
          </button>
        )}
      </div>

      {!hasData ? (
        <div className="h-[260px] lg:h-[320px] flex flex-col items-center justify-center text-center px-4">
          <p className="text-[16px] font-medium text-[#1F2933]">لا توجد بيانات لعرضها</p>
          <p className="text-[14px] text-[#52606D] mt-1">{emptyHint}</p>
        </div>
      ) : (
        <div className="pt-4">
          <div className="flex items-center gap-6 pb-3 text-[14px] text-[#1F2933]">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-[2px] bg-[#2F7D4F]" aria-hidden="true" />
              <span>الدخل</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-[2px] bg-[#B3402F]" aria-hidden="true" />
              <span>المصاريف</span>
            </span>
          </div>

          <div className="h-[260px] lg:h-[276px] overflow-x-auto">
            <svg
              width={svgWidth}
              height={chartHeight}
              viewBox={`0 0 ${svgWidth} ${chartHeight}`}
              className="min-w-full"
              role="img"
              aria-label={title}
            >
              {yTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={paddingLeft}
                    x2={svgWidth - paddingRight}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#E5E9EE"
                    strokeWidth={1}
                  />
                  <text
                    x={svgWidth - paddingRight + 8}
                    y={tick.y + 4}
                    textAnchor="start"
                    className="fill-[#52606D] text-[11px] tabular-nums"
                  >
                    {formatNumber(tick.value, 0)}
                  </text>
                </g>
              ))}

              {data.map((item, idx) => {
                const gx = paddingLeft + idx * groupWidth + groupWidth / 2;
                const barWidth = 18;
                const barGap = 6;
                const incH = (item.income / maxVal) * plotHeight;
                const expH = (item.expense / maxVal) * plotHeight;
                const isSelected = selectedKey === item.monthKey;

                return (
                  <g
                    key={item.monthKey}
                    onClick={() => setSelectedKey(isSelected ? null : item.monthKey)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={gx - groupWidth / 2 + 4}
                      y={paddingTop}
                      width={groupWidth - 8}
                      height={plotHeight + 28}
                      fill={isSelected ? '#EBF2F7' : 'transparent'}
                      rx={4}
                    />
                    {/* Income bar */}
                    <rect
                      x={gx - barWidth - barGap / 2}
                      y={paddingTop + plotHeight - incH}
                      width={barWidth}
                      height={Math.max(incH, item.income > 0 ? 2 : 0)}
                      fill="#2F7D4F"
                      rx={2}
                    />
                    {/* Expense bar */}
                    <rect
                      x={gx + barGap / 2}
                      y={paddingTop + plotHeight - expH}
                      width={barWidth}
                      height={Math.max(expH, item.expense > 0 ? 2 : 0)}
                      fill="#B3402F"
                      rx={2}
                    />
                    <text
                      x={gx}
                      y={paddingTop + plotHeight + 22}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        isSelected ? 'fill-[#1F4E79] font-bold' : 'fill-[#52606D]'
                      }`}
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {selectedItem && (
            <div
              className="mt-2 p-3 bg-[#FAFAF7] border border-[#D9DEE3] rounded-[4px] text-[14px] text-[#1F2933] flex flex-wrap items-center justify-between gap-3"
              aria-live="polite"
            >
              <span className="font-bold">{selectedItem.label}</span>
              <div className="flex flex-wrap items-center gap-4 tabular-nums">
                <span className="text-[#2F7D4F]">
                  الدخل: <span className="num-ltr font-bold">{formatAmountPlain(selectedItem.income, currency)}</span>
                </span>
                <span className="text-[#B3402F]">
                  المصاريف: <span className="num-ltr font-bold">{formatAmountPlain(selectedItem.expense, currency)}</span>
                </span>
              </div>
            </div>
          )}

          {showTable && (
            <div className="mt-4 pt-4 border-t border-[#D9DEE3] overflow-x-auto">
              <table className="w-full text-right border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#D9DEE3] text-[#52606D]">
                    <th className="py-2 font-medium">الشهر</th>
                    <th className="py-2 font-medium">الدخل</th>
                    <th className="py-2 font-medium">المصاريف</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row) => (
                    <tr key={row.monthKey} className="border-b border-[#D9DEE3] last:border-b-0">
                      <td className="py-2 text-[#1F2933]">{row.label}</td>
                      <td className="py-2 text-[#2F7D4F] tabular-nums">
                        <span className="num-ltr">{formatAmountPlain(row.income, currency)}</span>
                      </td>
                      <td className="py-2 text-[#B3402F] tabular-nums">
                        <span className="num-ltr">{formatAmountPlain(row.expense, currency)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [showTable, setShowTable] = useState(false);

  const hasData = data.length > 0;
  const selectedItem = data.find((d) => d.monthKey === selectedKey) ?? null;

  const chartHeight = 250;
  const paddingTop = 24;
  const paddingBottom = 40;
  const paddingLeft = 24;
  const paddingRight = 68;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  const minVal = Math.min(0, ...data.map((d) => d.balance));
  const maxVal = Math.max(0, ...data.map((d) => d.balance));
  const span = Math.max(100, maxVal - minVal);
  const adjustedMax = maxVal === minVal ? maxVal + 100 : maxVal + span * 0.1;
  const adjustedMin = maxVal === minVal ? minVal - 100 : minVal - span * 0.1;
  const totalSpan = Math.max(1, adjustedMax - adjustedMin);

  const valueToY = (val: number) =>
    paddingTop + ((adjustedMax - val) / totalSpan) * plotHeight;

  const zeroY = valueToY(0);
  const pointStep = Math.max(76, 840 / Math.max(1, data.length));
  const svgWidth = Math.max(520, paddingLeft + paddingRight + Math.max(0, data.length - 1) * pointStep + 60);

  const points = data.map((item, idx) => {
    const x =
      data.length === 1
        ? (paddingLeft + (svgWidth - paddingRight)) / 2
        : paddingLeft + 30 + idx * pointStep;
    const y = valueToY(item.balance);
    return { ...item, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#D9DEE3]">
        <div>
          <h2 className="text-[18px] font-bold text-[#1F2933] leading-[1.4]">{title}</h2>
          {subtitle && <p className="text-[12px] text-[#52606D] mt-0.5">{subtitle}</p>}
        </div>
        {hasData && (
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="min-h-[44px] px-3 py-2 text-[14px] font-medium text-[#1F4E79] hover:bg-[#EBF2F7] rounded-[4px] transition-colors whitespace-nowrap"
          >
            {showTable ? 'إخفاء جدول القيم' : 'عرض جدول القيم'}
          </button>
        )}
      </div>

      {!hasData ? (
        <div className="h-[280px] flex flex-col items-center justify-center text-center px-4">
          <p className="text-[16px] font-medium text-[#1F2933]">لا توجد بيانات لعرضها</p>
          <p className="text-[14px] text-[#52606D] mt-1">اختر نطاقاً يحتوي على عمليات ليظهر تطور الرصيد</p>
        </div>
      ) : (
        <div className="pt-4">
          <div className="h-[280px] overflow-x-auto">
            <svg
              width={svgWidth}
              height={chartHeight}
              viewBox={`0 0 ${svgWidth} ${chartHeight}`}
              className="min-w-full"
              role="img"
              aria-label={title}
            >
              {/* Zero reference line with explicit text label */}
              <line
                x1={paddingLeft}
                x2={svgWidth - paddingRight}
                y1={zeroY}
                y2={zeroY}
                stroke="#52606D"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <text
                x={svgWidth - paddingRight + 8}
                y={zeroY + 4}
                textAnchor="start"
                className="fill-[#52606D] text-[11px] font-medium"
              >
                خط الصفر (0)
              </text>

              {/* Max and min reference ticks */}
              <text
                x={svgWidth - paddingRight + 8}
                y={paddingTop + 4}
                textAnchor="start"
                className="fill-[#52606D] text-[11px] tabular-nums"
              >
                {formatNumber(adjustedMax, 0)}
              </text>
              <text
                x={svgWidth - paddingRight + 8}
                y={paddingTop + plotHeight}
                textAnchor="start"
                className="fill-[#52606D] text-[11px] tabular-nums"
              >
                {adjustedMin < 0 ? `-${formatNumber(adjustedMin, 0)}` : formatNumber(adjustedMin, 0)}
              </text>

              {points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#1F4E79"
                  strokeWidth={2.5}
                  points={polylinePoints}
                />
              )}

              {points.map((pt) => {
                const isSelected = selectedKey === pt.monthKey;
                const pointColor = pt.balance < 0 ? '#B3402F' : '#1F4E79';
                return (
                  <g
                    key={pt.monthKey}
                    onClick={() => setSelectedKey(isSelected ? null : pt.monthKey)}
                    className="cursor-pointer"
                  >
                    <circle cx={pt.x} cy={pt.y} r={18} fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 7 : 5}
                      fill={pointColor}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                    <text
                      x={pt.x}
                      y={paddingTop + plotHeight + 24}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        isSelected ? 'fill-[#1F4E79] font-bold' : 'fill-[#52606D]'
                      }`}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {selectedItem && (
            <div
              className="mt-2 p-3 bg-[#FAFAF7] border border-[#D9DEE3] rounded-[4px] text-[14px] text-[#1F2933] flex flex-wrap items-center justify-between gap-2"
              aria-live="polite"
            >
              <span className="font-bold">{selectedItem.label}</span>
              <span className={selectedItem.balance < 0 ? 'text-[#B3402F] font-bold' : 'text-[#1F2933] font-bold'}>
                الرصيد: <span className="num-ltr">{formatAmountPlain(selectedItem.balance, currency)}</span>
              </span>
            </div>
          )}

          {showTable && (
            <div className="mt-4 pt-4 border-t border-[#D9DEE3] overflow-x-auto">
              <table className="w-full text-right border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#D9DEE3] text-[#52606D]">
                    <th className="py-2 font-medium">الشهر</th>
                    <th className="py-2 font-medium">الرصيد</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row) => (
                    <tr key={row.monthKey} className="border-b border-[#D9DEE3] last:border-b-0">
                      <td className="py-2 text-[#1F2933]">{row.label}</td>
                      <td
                        className={`py-2 font-medium tabular-nums ${
                          row.balance < 0 ? 'text-[#B3402F]' : 'text-[#1F2933]'
                        }`}
                      >
                        <span className="num-ltr">{formatAmountPlain(row.balance, currency)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
