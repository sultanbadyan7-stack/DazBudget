import { CurrencyCode, DateFormatPattern } from '../types';

export const CURRENCY_OPTIONS: { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: 'SAR', symbol: 'ر.س', label: 'ريال سعودي (ر.س)' },
  { code: 'AED', symbol: 'د.إ', label: 'درهم إماراتي (د.إ)' },
  { code: 'EGP', symbol: 'ج.م', label: 'جنيه مصري (ج.م)' },
  { code: 'KWD', symbol: 'د.ك', label: 'دينار كويتي (د.ك)' },
  { code: 'JOD', symbol: 'د.أ', label: 'دينار أردني (د.أ)' },
  { code: 'USD', symbol: '$', label: 'دولار أمريكي ($)' },
  { code: 'EUR', symbol: '€', label: 'يورو (€)' },
];

export const DATE_FORMAT_OPTIONS: { pattern: DateFormatPattern; label: string }[] = [
  { pattern: 'D MMMM YYYY', label: 'يوم اسم_الشهر سنة' },
  { pattern: 'YYYY-MM-DD', label: 'سنة-شهر-يوم' },
  { pattern: 'DD/MM/YYYY', label: 'يوم/شهر/سنة' },
  { pattern: 'DD-MM-YYYY', label: 'يوم-شهر-سنة' },
];

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export function getCurrencySymbol(code: CurrencyCode): string {
  return CURRENCY_OPTIONS.find((c) => c.code === code)?.symbol ?? 'ر.س';
}

export function formatNumber(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(safe));
}

export function formatAmountParts(
  value: number,
  currency: CurrencyCode,
  options?: { forceSign?: boolean }
): { sign: string; numeric: string; symbol: string; fullLtr: string } {
  const safe = Number.isFinite(value) ? value : 0;
  const isNeg = safe < 0;
  const sign = isNeg ? '−' : options?.forceSign && safe > 0 ? '+' : '';
  const numeric = formatNumber(safe, 2);
  const symbol = getCurrencySymbol(currency);
  return {
    sign,
    numeric,
    symbol,
    fullLtr: `${sign}${numeric}`,
  };
}

export function formatAmountPlain(
  value: number,
  currency: CurrencyCode,
  options?: { forceSign?: boolean }
): string {
  const { sign, numeric, symbol } = formatAmountParts(value, currency, options);
  return `${sign}${numeric} ${symbol}`;
}

export function formatPercentage(value: number, decimals = 0): string {
  return `${formatNumber(value, decimals)}%`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addMonthsISO(iso: string, months: number): string {
  const date = parseISODate(iso);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDayOfTargetMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDayOfTargetMonth));
  return toISODate(date);
}

export function addYearsISO(iso: string, years: number): string {
  return addMonthsISO(iso, years * 12);
}

export function formatDate(
  iso: string,
  pattern: DateFormatPattern = 'D MMMM YYYY',
  options?: { dropCurrentYear?: boolean }
): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  const [y, m, d] = iso.split('-');
  const monthIdx = Number(m) - 1;
  const dayNum = Number(d);
  const currentYear = String(new Date().getFullYear());

  switch (pattern) {
    case 'D MMMM YYYY': {
      const monthName = ARABIC_MONTHS[monthIdx] ?? m;
      if (options?.dropCurrentYear && y === currentYear) {
        return `${dayNum} ${monthName}`;
      }
      return `${dayNum} ${monthName} ${y}`;
    }
    case 'YYYY-MM-DD':
      return `${y}-${m}-${d}`;
    case 'DD/MM/YYYY':
      return `${d}/${m}/${y}`;
    case 'DD-MM-YYYY':
      return `${d}-${m}-${y}`;
    default:
      return `${dayNum} ${ARABIC_MONTHS[monthIdx] ?? m} ${y}`;
  }
}

export function formatRelativeDate(iso: string): string {
  const today = getTodayISO();
  const diff = daysBetweenISO(today, iso);
  if (diff === 0) return 'اليوم';
  if (diff > 0 && diff <= 7) return `بعد ${diff} ${diff === 1 ? 'يوم' : diff === 2 ? 'يومين' : 'أيام'}`;
  if (diff < 0) {
    const abs = Math.abs(diff);
    return `متأخر ${abs} ${abs === 1 ? 'يوم' : abs === 2 ? 'يومين' : abs <= 10 ? 'أيام' : 'يوماً'}`;
  }
  return formatDate(iso, 'D MMMM YYYY', { dropCurrentYear: true });
}

export function getMonthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-');
  const monthIdx = Number(m) - 1;
  return `${ARABIC_MONTHS[monthIdx] ?? m} ${y}`;
}

export function getPreviousMonthKeys(anchorMonthKey: string, count: number): string[] {
  const [y, m] = anchorMonthKey.split('-').map(Number);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(y, (m || 1) - 1 - i, 1);
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    result.push(`${yy}-${mm}`);
  }
  return result;
}

export function getAdjacentMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function daysBetweenISO(fromISO: string, toISO: string): number {
  const from = parseISODate(fromISO);
  const to = parseISODate(toISO);
  const diffMs = to.getTime() - from.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
