import { useState } from 'react';
import { PersianDatePicker } from './components/PersianDatePicker';
import { dateToJalaali } from './utils/jalaali';

export default function TestCalendar() {
  const [startDate, setStartDate] = useState('2024-11-27');
  const [endDate, setEndDate] = useState('2025-01-15');
  const [birthDate, setBirthDate] = useState('1990-05-10');

  const formatPersianDate = (isoDate: string) => {
    try {
      const date = new Date(isoDate);
      const jDate = dateToJalaali(date);
      return `${jDate.year}/${jDate.month.toString().padStart(2, '0')}/${jDate.day.toString().padStart(2, '0')}`;
    } catch {
      return isoDate;
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--color-bg-primary))] p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl mb-2">تست تقویم شمسی جدید</h1>
          <p className="text-[hsl(var(--color-text-secondary))]">
            با قابلیت انتخاب سریع سال و ماه
          </p>
        </div>
        
        {/* تست ۱: تاریخ شروع */}
        <div className="card p-6">
          <h2 className="text-lg mb-4 pb-3 border-b border-[hsl(var(--color-border))]">
            تاریخ شروع پروژه
          </h2>
          <PersianDatePicker
            label="تاریخ شروع"
            value={startDate}
            onChange={setStartDate}
            placeholder="انتخاب تاریخ شروع"
            required
          />
          
          <div className="mt-4 p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg text-sm">
            <div className="flex justify-between items-center">
              <span className="text-[hsl(var(--color-text-secondary))]">میلادی:</span>
              <span className="font-mono">{startDate}</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[hsl(var(--color-text-secondary))]">شمسی:</span>
              <span className="font-mono">{formatPersianDate(startDate)}</span>
            </div>
          </div>
        </div>

        {/* تست ۲: تاریخ پایان */}
        <div className="card p-6">
          <h2 className="text-lg mb-4 pb-3 border-b border-[hsl(var(--color-border))]">
            تاریخ پایان پروژه
          </h2>
          <PersianDatePicker
            label="تاریخ پایان"
            value={endDate}
            onChange={setEndDate}
            placeholder="انتخاب تاریخ پایان"
          />
          
          <div className="mt-4 p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg text-sm">
            <div className="flex justify-between items-center">
              <span className="text-[hsl(var(--color-text-secondary))]">میلادی:</span>
              <span className="font-mono">{endDate}</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[hsl(var(--color-text-secondary))]">شمسی:</span>
              <span className="font-mono">{formatPersianDate(endDate)}</span>
            </div>
          </div>
        </div>

        {/* تست ۳: تاریخ تولد (سال قدیمی‌تر) */}
        <div className="card p-6">
          <h2 className="text-lg mb-4 pb-3 border-b border-[hsl(var(--color-border))]">
            تاریخ تولد
          </h2>
          <PersianDatePicker
            label="تاریخ تولد"
            value={birthDate}
            onChange={setBirthDate}
            placeholder="انتخاب تاریخ تولد"
          />
          
          <div className="mt-4 p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg text-sm">
            <div className="flex justify-between items-center">
              <span className="text-[hsl(var(--color-text-secondary))]">میلادی:</span>
              <span className="font-mono">{birthDate}</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[hsl(var(--color-text-secondary))]">شمسی:</span>
              <span className="font-mono">{formatPersianDate(birthDate)}</span>
            </div>
          </div>
        </div>

        {/* راهنما */}
        <div className="card p-6 bg-[hsl(var(--color-accent))]/10 border-[hsl(var(--color-accent))]/20">
          <h3 className="mb-3">✨ قابلیت‌های جدید:</h3>
          <ul className="space-y-2 text-sm text-[hsl(var(--color-text-secondary))]">
            <li className="flex items-start gap-2">
              <span className="text-[hsl(var(--color-accent))]">•</span>
              <span>روی نام ماه و سال کلیک کنید تا منوی انتخاب سریع باز شود</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[hsl(var(--color-accent))]">•</span>
              <span>لیست سال‌ها از ۱۳۸۰ تا ۱۴۲۰ قابل انتخاب است</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[hsl(var(--color-accent))]">•</span>
              <span>سال ۱۴۰۳ (سال فعلی) با نوار کناری هایلایت شده است</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[hsl(var(--color-accent))]">•</span>
              <span>اسکرول خودکار به سال انتخاب شده هنگام باز شدن منو</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
