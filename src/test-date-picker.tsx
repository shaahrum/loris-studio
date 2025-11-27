import { useState } from 'react';
import { PersianDatePicker } from './components/PersianDatePicker';

export default function TestDatePicker() {
  const [date1, setDate1] = useState('2024-03-15');
  const [date2, setDate2] = useState('');
  const [date3, setDate3] = useState('');

  return (
    <div className="min-h-screen bg-[hsl(var(--color-bg-primary))] p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="card p-6">
          <h1 className="text-2xl mb-6">تست تقویم شمسی</h1>
          
          <div className="space-y-6">
            {/* تست 1: با مقدار اولیه و label */}
            <div>
              <PersianDatePicker
                label="تاریخ شروع پروژه"
                value={date1}
                onChange={setDate1}
                required
              />
              <p className="text-sm text-[hsl(var(--color-text-tertiary))] mt-2">
                مقدار میلادی: {date1 || 'خالی'}
              </p>
            </div>

            {/* تست 2: بدون مقدار اولیه */}
            <div>
              <PersianDatePicker
                label="تاریخ پایان پروژه"
                value={date2}
                onChange={setDate2}
                placeholder="لطفاً تاریخی انتخاب کنید"
              />
              <p className="text-sm text-[hsl(var(--color-text-tertiary))] mt-2">
                مقدار میلادی: {date2 || 'خالی'}
              </p>
            </div>

            {/* تست 3: با خطا */}
            <div>
              <PersianDatePicker
                label="تاریخ تولد"
                value={date3}
                onChange={setDate3}
                error={!date3 ? 'این فیلد الزامی است' : undefined}
                required
              />
              <p className="text-sm text-[hsl(var(--color-text-tertiary))] mt-2">
                مقدار میلادی: {date3 || 'خالی'}
              </p>
            </div>
          </div>

          {/* خلاصه نتایج */}
          <div className="mt-8 p-4 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
            <h2 className="mb-3">نتایج تست:</h2>
            <div className="space-y-2 text-sm">
              <div>تاریخ 1: <span className="text-[hsl(var(--color-primary))]">{date1}</span></div>
              <div>تاریخ 2: <span className="text-[hsl(var(--color-primary))]">{date2 || '---'}</span></div>
              <div>تاریخ 3: <span className="text-[hsl(var(--color-primary))]">{date3 || '---'}</span></div>
            </div>
          </div>

          {/* دکمه‌های تست */}
          <div className="mt-6 flex gap-4">
            <button
              onClick={() => {
                const today = new Date().toISOString().split('T')[0];
                setDate2(today);
              }}
              className="btn-outline"
            >
              تنظیم تاریخ 2 روی امروز
            </button>
            <button
              onClick={() => {
                setDate1('');
                setDate2('');
                setDate3('');
              }}
              className="btn-outline"
            >
              پاک کردن همه
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
