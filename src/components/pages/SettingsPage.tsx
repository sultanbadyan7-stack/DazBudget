import React, { useEffect, useRef, useState } from 'react';
import { AppSettings, CurrencyCode, DateFormatPattern } from '../../types';
import {
  CURRENCY_OPTIONS,
  DATE_FORMAT_OPTIONS,
  formatDate,
  getTodayISO,
} from '../../utils/formatters';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onUpdateSettings }) => {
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

  return (
    <div className="max-w-[560px] space-y-6 lg:space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[22px] font-bold text-[#1F2933] leading-[1.4]">الإعدادات</h1>
        {savedVisible && (
          <span
            role="status"
            aria-live="polite"
            className="text-[14px] font-medium text-[#2F7D4F] bg-[#EFF7F2] border border-[#CBE5D5] px-3 py-1 rounded-[4px]"
          >
            تم الحفظ
          </span>
        )}
      </div>

      {/* Card 1: Currency */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6 space-y-3">
        <label htmlFor="setting-currency" className="block text-[18px] font-bold text-[#1F2933]">
          العملة
        </label>
        <select
          id="setting-currency"
          value={settings.currency}
          onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
          className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
        >
          {CURRENCY_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      </section>

      {/* Card 2: Date Format with live preview */}
      <section className="bg-white border border-[#D9DEE3] rounded-[8px] p-4 sm:p-6 space-y-3">
        <label htmlFor="setting-date-format" className="block text-[18px] font-bold text-[#1F2933]">
          تنسيق التاريخ
        </label>
        <select
          id="setting-date-format"
          value={settings.dateFormat}
          onChange={(e) => handleDateFormatChange(e.target.value as DateFormatPattern)}
          className="w-full min-h-[44px] px-3 py-2 text-[14px] bg-white border border-[#D9DEE3] rounded-[4px] focus:outline-none focus:border-[#1F4E79]"
        >
          {DATE_FORMAT_OPTIONS.map((opt) => (
            <option key={opt.pattern} value={opt.pattern}>
              {opt.label} — مثال: {formatDate(todayISO, opt.pattern)}
            </option>
          ))}
        </select>
        <p className="text-[14px] text-[#52606D]">
          معاينة العرض الحالي:{' '}
          <strong className="text-[#1F2933] tabular-nums">
            {formatDate(todayISO, settings.dateFormat)}
          </strong>
        </p>
      </section>
    </div>
  );
};
