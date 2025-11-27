import { useState, useEffect } from 'react';
import { PersianDatePicker } from './components/PersianDatePicker';
import { dateToJalaali, PERSIAN_WEEKDAYS, PERSIAN_MONTHS } from './utils/jalaali';

export default function TestCalendarFix() {
  const [testDate, setTestDate] = useState('2025-11-27'); // امروز
  const [jalaaliInfo, setJalaaliInfo] = useState<any>(null);

  useEffect(() => {
    // محاسبه اطلاعات تاریخ شمسی
    // Parse کردن YYYY-MM-DD به عنوان local date
    const [year, month, day] = testDate.split('-').map(Number);
    const date = new Date(year, month - 1, day, 12, 0, 0); // local time, ساعت 12 ظهر
    const jDate = dateToJalaali(date);
    
    // روز هفته - چون date از string ساخته شده و local time داره، از getDay استفاده می‌کنیم
    const dayOfWeek = date.getDay();
    const persianDayOfWeek = (dayOfWeek + 1) % 7; // تبدیل به فرمت ایرانی (شنبه = 0)
    const weekdayName = PERSIAN_WEEKDAYS[persianDayOfWeek];
    
    setJalaaliInfo({
      jDate,
      weekdayName,
      monthName: PERSIAN_MONTHS[jDate.month - 1],
      gregorian: {
        year: year,
        month: month,
        day: day,
        dayOfWeek: date.getDay(),
      }
    });
  }, [testDate]);

  return (
    <div className="min-h-screen bg-[hsl(var(--color-bg-primary))] p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="card p-6">
          <h1 className="text-2xl mb-4">تست تقویم شمسی - نسخه اصلاح شده</h1>
          <p className="text-[hsl(var(--color-text-secondary))]">
            بررسی صحت محاسبه تاریخ و روز هفته
          </p>
        </div>

        {/* اطلاعات امروز */}
        <div className="card p-6">
          <h2 className="text-lg mb-4 pb-3 border-b border-[hsl(var(--color-border))]">
            اطلاعات تاریخ امروز
          </h2>
          
          {jalaaliInfo && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* تاریخ شمسی */}
              <div className="space-y-3">
                <h3 className="font-medium text-[hsl(var(--color-accent))]">تاریخ شمسی</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">سال:</span>
                    <span>{jalaaliInfo.jDate.year}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">ماه:</span>
                    <span>{jalaaliInfo.monthName} ({jalaaliInfo.jDate.month})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">روز:</span>
                    <span>{jalaaliInfo.jDate.day}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">روز هفته:</span>
                    <span className="font-medium text-[hsl(var(--color-primary))]">
                      {jalaaliInfo.weekdayName}
                    </span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-[hsl(var(--color-accent-light))] rounded-lg">
                  <p className="text-center text-lg">
                    {jalaaliInfo.weekdayName}، {jalaaliInfo.jDate.day} {jalaaliInfo.monthName} {jalaaliInfo.jDate.year}
                  </p>
                </div>
              </div>

              {/* تاریخ میلادی */}
              <div className="space-y-3">
                <h3 className="font-medium text-[hsl(var(--color-accent))]">تاریخ میلادی</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">سال:</span>
                    <span>{jalaaliInfo.gregorian.year}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">ماه:</span>
                    <span>{jalaaliInfo.gregorian.month}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">روز:</span>
                    <span>{jalaaliInfo.gregorian.day}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--color-text-secondary))]">Day of Week (JS):</span>
                    <span>{jalaaliInfo.gregorian.dayOfWeek}</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
                  <p className="text-center">
                    {testDate}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-[hsl(var(--color-success-light))] border border-[hsl(var(--color-success))] rounded-lg">
            <p className="text-sm">
              <strong>انتظار:</strong> امروز ۶ آذر ۱۴۰۴ و پنجشنبه است
            </p>
            <p className="text-sm mt-2">
              <strong>نتیجه محاسبه:</strong> {jalaaliInfo && `${jalaaliInfo.jDate.day} ${jalaaliInfo.monthName} ${jalaaliInfo.jDate.year} - ${jalaaliInfo.weekdayName}`}
            </p>
          </div>
        </div>

        {/* تست DatePicker */}
        <div className="card p-6">
          <h2 className="text-lg mb-4 pb-3 border-b border-[hsl(var(--color-border))]">
            تست انتخاب تاریخ
          </h2>
          
          <PersianDatePicker
            label="تاریخ مورد نظر"
            value={testDate}
            onChange={setTestDate}
            placeholder="انتخاب تاریخ"
          />
          
          <div className="mt-4 p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg text-sm">
            <div className="flex justify-between items-center">
              <span className="text-[hsl(var(--color-text-secondary))]">مقدار میلادی:</span>
              <span className="font-mono">{testDate}</span>
            </div>
          </div>
        </div>

        {/* راهنما */}
        <div className="card p-6">
          <h2 className="text-lg mb-4">راهنما</h2>
          <div className="space-y-2 text-sm text-[hsl(var(--color-text-secondary))]">
            <p>✅ کلیک روی input برای باز کردن تقویم</p>
            <p>✅ انتخاب هر روز از ماه</p>
            <p>✅ جابجایی بین ماه‌ها با دکمه‌های navigation</p>
            <p>✅ دکمه "امروز" برای بازگشت به تاریخ جاری</p>
            <p>✅ نمایش صحیح روز هفته برای هر تاریخ</p>
          </div>
        </div>
      </div>
    </div>
  );
}
