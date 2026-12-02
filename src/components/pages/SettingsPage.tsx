import React, { useEffect, useRef, useState } from 'react';
import { AppSettings, CurrencyCode, DateFormatPattern, ThemeMode } from '../../types';
import {
  CURRENCY_OPTIONS,
  DATE_FORMAT_OPTIONS,
  formatDate,
  getTodayISO,
} from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { IconChip } from '../ui/IconSlot';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

const CONTACT_HANDLE = 'dr_daz1';

const CONTACT_LINKS = [
  {
    id: 'tiktok',
    iconName: 'social-tiktok',
    label: 'تيك توك',
    ariaLabel: `تيك توك: ${CONTACT_HANDLE}`,
    href: `https://www.tiktok.com/@${CONTACT_HANDLE}`,
  },
  {
    id: 'instagram',
    iconName: 'social-instagram',
    label: 'إنستغرام',
    ariaLabel: `إنستغرام: ${CONTACT_HANDLE}`,
    href: `https://www.instagram.com/${CONTACT_HANDLE}`,
  },
  {
    id: 'telegram',
    iconName: 'social-telegram',
    label: 'تيليجرام',
    ariaLabel: `تيليجرام: ${CONTACT_HANDLE}`,
    href: `https://t.me/${CONTACT_HANDLE}`,
  },
] as const;

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  theme = 'light',
}) => {
  const [savedVisible, setSavedVisible] = useState(false);
  const timerRef = useRef<number | null>(null);
  const todayISO = getTodayISO();

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerSavedNotice = () => {
    setSavedVisible(true);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setSavedVisible(false);
    }, 3000);
  };

  const handleCurrencyChange = (currency: CurrencyCode) => {
    onUpdateSettings({ ...settings, currency });
    triggerSavedNotice();
  };

  const handleDateFormatChange = (dateFormat: DateFormatPattern) => {
    onUpdateSettings({ ...settings, dateFormat });
    triggerSavedNotice();
  };

  const handleThemeToggle = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    onUpdateSettings({ ...settings, theme: nextTheme });
    triggerSavedNotice();
  };

  const isDark = theme === 'dark';

  return (
    <div className="max-w-[720px] space-y-6 md:space-y-8">
      {/* Page Header */}
      <header className="flex items-center justify-between gap-4 md:min-h-[72px]">
        <h1 className="text-[24px] font-bold text-text leading-[1.3]">الإعدادات</h1>
        {savedVisible && (
          <div role="status" aria-live="polite">
            <Badge tone="income">تم الحفظ</Badge>
          </div>
        )}
      </header>

      {/* Appearance Card */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <IconChip name={isDark ? 'theme-dark' : 'theme-light'} tone="primary" />
            <div>
              <h2 className="text-[18px] font-semibold text-text leading-[1.4]">المظهر</h2>
              <p className="text-[13px] text-text-secondary">
                {isDark ? 'الوضع الداكن مفعّل' : 'الوضع الفاتح مفعّل'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="تبديل المظهر الداكن"
            onClick={handleThemeToggle}
            className={`relative min-h-[44px] inline-flex items-center gap-2.5 px-4 py-2 rounded-full border transition-colors whitespace-nowrap ${
              isDark
                ? 'bg-primary-strong text-primary-on-strong border-primary-strong'
                : 'bg-background text-text border-border hover:border-primary'
            }`}
          >
            <span className="text-[15px] font-medium">{isDark ? 'داكن' : 'فاتح'}</span>
            <span
              aria-hidden="true"
              className={`w-10 h-6 rounded-full p-0.5 flex items-center transition-colors ${
                isDark ? 'bg-black/25 justify-end' : 'bg-border justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-card shadow-sm" />
            </span>
          </button>
        </div>
      </section>

      {/* Currency Card */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <IconChip name="income-default" tone="primary" />
            <div>
              <label htmlFor="setting-currency" className="block text-[18px] font-semibold text-text leading-[1.4]">
                العملة
              </label>
              <p className="text-[13px] text-text-secondary">
                تظهر بجانب جميع المبالغ في التقارير والجداول
              </p>
            </div>
          </div>

          <select
            id="setting-currency"
            value={settings.currency}
            onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
            className="w-full sm:w-[240px] min-h-[44px] px-3.5 py-2 text-[15px] bg-card border border-border rounded-[12px] text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {CURRENCY_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Date Format Card */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <IconChip name="commitment-default" tone="primary" />
            <div>
              <label htmlFor="setting-date-format" className="block text-[18px] font-semibold text-text leading-[1.4]">
                تنسيق التاريخ
              </label>
              <p className="text-[13px] text-text-secondary tabular-nums">
                معاينة: {formatDate(todayISO, settings.dateFormat)}
              </p>
            </div>
          </div>

          <select
            id="setting-date-format"
            value={settings.dateFormat}
            onChange={(e) => handleDateFormatChange(e.target.value as DateFormatPattern)}
            className="w-full sm:w-[240px] min-h-[44px] px-3.5 py-2 text-[15px] bg-card border border-border rounded-[12px] text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {DATE_FORMAT_OPTIONS.map((opt) => (
              <option key={opt.pattern} value={opt.pattern}>
                {opt.label} — {formatDate(todayISO, opt.pattern)}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Contact Me Card */}
      <section className="bg-card border border-border rounded-[16px] p-4 md:p-6 shadow-[0_1px_2px_rgba(31,42,46,0.06)] dark:shadow-none">
        <div className="pb-4 border-b border-border">
          <h2 className="text-[18px] font-semibold text-text leading-[1.4]">تواصل معي</h2>
          <p className="text-[13px] text-text-secondary mt-0.5">تابعني أو راسلني عبر حساباتي</p>
        </div>

        <ul className="divide-y divide-border/70 pt-2">
          {CONTACT_LINKS.map((item) => (
            <li key={item.id}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.ariaLabel}
                className="w-full min-h-[56px] px-2 py-2 flex items-center justify-between gap-3 rounded-[12px] hover:bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <IconChip name={item.iconName} tone="primary" />
                  <span className="text-[15px] font-medium text-text">{item.label}</span>
                </span>
                <span dir="ltr" className="text-[13px] text-text-secondary shrink-0">
                  {CONTACT_HANDLE}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
