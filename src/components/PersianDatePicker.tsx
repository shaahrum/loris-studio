import { useState, useEffect, useRef } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { 
  dateToJalaali, 
  jalaaliToDate, 
  formatJalaaliDate, 
  PERSIAN_MONTHS, 
  PERSIAN_WEEKDAYS,
  getMonthLength,
  JalaaliDate
} from '../utils/jalaali';

interface PersianDatePickerProps {
  value: string; // YYYY-MM-DD (میلادی)
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string;
}

const persianWeekDaysShort = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

export function PersianDatePicker({ 
  value, 
  onChange, 
  label, 
  placeholder, 
  className = '', 
  required, 
  error 
}: PersianDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const [selectedJalali, setSelectedJalali] = useState<JalaaliDate | null>(null);
  const [viewMonth, setViewMonth] = useState(9); // آذر
  const [viewYear, setViewYear] = useState(1404);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse کردن YYYY-MM-DD به عنوان local date (نه UTC)
  const parseLocalDate = (dateStr: string): Date => {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day, 12, 0, 0); // ساعت 12 ظهر local time
  };

  // تبدیل value میلادی به شمسی برای نمایش
  useEffect(() => {
    if (value) {
      try {
        // Parse کردن به عنوان local date برای جلوگیری از timezone issues
        const date = parseLocalDate(value);
        if (!isNaN(date.getTime())) {
          const jDate = dateToJalaali(date);
          setSelectedJalali(jDate);
          setViewMonth(jDate.month);
          setViewYear(jDate.year);
          setDisplayValue(formatJalaaliDate(jDate));
        }
      } catch (error) {
        console.error('Error parsing date:', error);
      }
    } else {
      // اگه value خالی باشه، view رو روی ماه جاری بذار
      const today = new Date();
      const jToday = dateToJalaali(today);
      setViewMonth(jToday.month);
      setViewYear(jToday.year);
    }
  }, [value]);

  // بستن dropdown با کلیک خارج
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    // استفاده از click به جای mousedown تا onClick روی دکمه‌ها اول اجرا بشه
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  function handleDayClick(day: number, e?: React.MouseEvent) {
    e?.stopPropagation();
    
    try {
      // تبدیل به میلادی
      const gregorianDate = jalaaliToDate({ year: viewYear, month: viewMonth, day });
      
      // فرمت کردن به YYYY-MM-DD
      const year = gregorianDate.getUTCFullYear();
      const month = String(gregorianDate.getUTCMonth() + 1).padStart(2, '0');
      const dayStr = String(gregorianDate.getUTCDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${dayStr}`;
      
      // به‌روز کردن state های داخلی
      setSelectedJalali({ year: viewYear, month: viewMonth, day });
      setDisplayValue(formatJalaaliDate({ year: viewYear, month: viewMonth, day }));
      
      onChange(formattedDate);
      setIsOpen(false);
    } catch (error) {
      console.error('Error in handleDayClick:', error);
    }
  }

  function handlePrevMonth() {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }

  // محاسبه روزهای ماه
  const daysInMonth = getMonthLength(viewYear, viewMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  
  // پیدا کردن اولین روز ماه (روز هفته)
  const getFirstDayOfWeek = () => {
    try {
      const firstDay = jalaaliToDate({ year: viewYear, month: viewMonth, day: 1 });
      // چون jalaaliToDate با UTC ست می‌کنه، از getUTCDay استفاده می‌کنیم
      // در جاوااسکریپت: getUTCDay() برمی‌گردونه:
      // 0=یکشنبه (Sunday)، 1=دوشنبه، 2=سه‌شنبه، 3=چهارشنبه، 4=پنجشنبه، 5=جمعه، 6=شنبه (Saturday)
      // در تقویم ایرانی می‌خوایم: 
      // 0=شنبه، 1=یکشنبه، 2=دوشنبه، 3=سه‌شنبه، 4=چهارشنبه، 5=پنجشنبه، 6=جمعه
      // فرمول تبدیل: (jsDay + 1) % 7
      const dayOfWeek = firstDay.getUTCDay();
      return (dayOfWeek + 1) % 7; // شنبه = 0
    } catch (error) {
      console.error('Error calculating first day:', error);
      return 0;
    }
  };
  
  const firstDayOfWeek = getFirstDayOfWeek();
  const emptyDays = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  
  // محاسبه امروز یک بار (برای بهینه‌سازی)
  const today = new Date();
  const jToday = dateToJalaali(today);

  return (
    <div className="relative">
      {label && (
        <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
          {label}
          {required && <span className="text-[hsl(var(--color-error))] mr-1">*</span>}
        </label>
      )}
      
      <div ref={containerRef} className="relative">
        <div className="relative">
          <input
            type="text"
            value={displayValue}
            readOnly
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
            placeholder={placeholder || 'انتخاب تاریخ'}
            className={`input cursor-pointer ${error ? 'border-[hsl(var(--color-error))]' : ''} ${className}`}
            required={required}
          />
          <Calendar 
            className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-text-tertiary))] pointer-events-none" 
          />
        </div>

        {isOpen && (
        <div 
          className="absolute top-full left-0 mt-2 z-50 w-full min-w-[320px] card p-4 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNextMonth();
              }}
              className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
              aria-label="ماه بعد"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="font-medium">
              {PERSIAN_MONTHS[viewMonth - 1]} {viewYear}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrevMonth();
              }}
              className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
              aria-label="ماه قبل"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* نام روزهای هفته */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {persianWeekDaysShort.map((day, i) => (
              <div
                key={i}
                className="text-center text-xs text-[hsl(var(--color-text-tertiary))] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* روزها */}
          <div className="grid grid-cols-7 gap-1">
            {emptyDays.map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {days.map((day) => {
              const isSelected = selectedJalali &&
                                 selectedJalali.year === viewYear && 
                                 selectedJalali.month === viewMonth && 
                                 selectedJalali.day === day;
              
              // چک کردن امروز
              const isToday = jToday.year === viewYear && 
                              jToday.month === viewMonth && 
                              jToday.day === day;
              
              return (
                <button
                  key={day}
                  type="button"
                  onClick={(e) => handleDayClick(day, e)}
                  className={`
                    aspect-square rounded-lg text-sm transition-all
                    flex items-center justify-center
                    ${isSelected 
                      ? 'bg-[hsl(var(--color-primary))] text-white hover:bg-[hsl(var(--color-primary))]' 
                      : isToday
                      ? 'bg-[hsl(var(--color-accent-light))] text-[hsl(var(--color-accent))] hover:bg-[hsl(var(--color-accent-light))]'
                      : 'hover:bg-[hsl(var(--color-bg-tertiary))]'
                    }
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* دکمه امروز */}
          <div className="mt-4 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const today = new Date();
                const jToday = dateToJalaali(today);
                
                // به‌روز کردن view و انتخاب امروز
                setViewYear(jToday.year);
                setViewMonth(jToday.month);
                setSelectedJalali(jToday);
                setDisplayValue(formatJalaaliDate(jToday));
                
                // ارسال تاریخ میلادی به parent
                const year = today.getFullYear();
                const month = String(today.getMonth() + 1).padStart(2, '0');
                const day = String(today.getDate()).padStart(2, '0');
                const formattedDate = `${year}-${month}-${day}`;
                
                onChange(formattedDate);
                setIsOpen(false);
              }}
              className="w-full btn-outline text-sm py-2"
            >
              امروز
            </button>
          </div>
        </div>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-[hsl(var(--color-error))] mt-1">{error}</p>
      )}
    </div>
  );
}
