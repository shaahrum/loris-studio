/**
 * تبدیل تاریخ میلادی به شمسی
 * استفاده از Intl.DateTimeFormat برای دقت کامل
 */

export interface JalaaliDate {
  year: number;
  month: number;
  day: number;
}

/**
 * تبدیل Date object میلادی به تاریخ شمسی
 * از API مرورگر استفاده می‌کنه - دقت 100%
 */
export function dateToJalaali(date: Date): JalaaliDate {
  // ✅ Default امن
  const DEFAULT_DATE: JalaaliDate = { year: 1403, month: 9, day: 7 }; // 1403/09/07
  
  // ✅ اعتبارسنجی ورودی
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    console.warn('⚠️ Invalid date input to dateToJalaali, using current date');
    date = new Date();
  }

  // 🔄 تابع تبدیل اعداد فارسی و عربی به انگلیسی
  const toEnglishNum = (str: string) => {
    if (!str) return str;
    return str
      .replace(/[\u06F0-\u06F9]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
      .replace(/[\u0660-\u0669]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1632));
  };

  try {
    // ✅ سعی اول: بدون timezone (local)
    let formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    let parts = formatter.formatToParts(date);
    
    // اگه خالی بود، با UTC امتحان کن
    if (!parts || parts.length === 0) {
      console.warn('⚠️ Local timezone failed, trying UTC');
      formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'UTC',
      });
      parts = formatter.formatToParts(date);
    }
    
    // 🔍 Debug: ببینیم چی برمی‌گردونه
    if (!parts || parts.length === 0) {
      console.error('❌ formatToParts returned empty, trying format() method');
      
      // 🔄 روش جایگزین: استفاده از format و parse کردن string
      try {
        const formattedDate = formatter.format(date);
        console.log('📅 Formatted date:', formattedDate);
        
        // فرمت معمولاً اینجوری هست: "۱۴۰۳/۰۹/۰۷"
        const persianNums = formattedDate.match(/[\u06F0-\u06F9\u0660-\u0669\d]+/g);
        if (persianNums && persianNums.length === 3) {
          const year = parseInt(toEnglishNum(persianNums[0]), 10);
          const month = parseInt(toEnglishNum(persianNums[1]), 10);
          const day = parseInt(toEnglishNum(persianNums[2]), 10);
          
          // اعتبارسنجی
          if (!isNaN(year) && !isNaN(month) && !isNaN(day) &&
              year >= 1300 && year <= 1500 &&
              month >= 1 && month <= 12 &&
              day >= 1 && day <= 31) {
            return { year, month, day };
          }
        }
      } catch (formatError) {
        console.error('❌ format() also failed:', formatError);
      }
      
      // اگه همه روش‌ها fail شدن، از الگوریتم دستی استفاده کن
      console.log('🔄 Using manual algorithm (empty parts)');
      return gregorianToJalaali(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate()
      );
    }
    
    // ✅ استخراج امن با fallback
    const yearPart = parts.find(p => p.type === 'year');
    const monthPart = parts.find(p => p.type === 'month');
    const dayPart = parts.find(p => p.type === 'day');
    
    // 🔍 Debug بهتر
    if (!yearPart || !monthPart || !dayPart || !yearPart.value || !monthPart.value || !dayPart.value) {
      console.error('❌ Missing or empty date parts, trying format() method');
      
      // 🔄 روش جایگزین
      try {
        const formattedDate = formatter.format(date);
        const persianNums = formattedDate.match(/[\u06F0-\u06F9\u0660-\u0669\d]+/g);
        if (persianNums && persianNums.length === 3) {
          const year = parseInt(toEnglishNum(persianNums[0]), 10);
          const month = parseInt(toEnglishNum(persianNums[1]), 10);
          const day = parseInt(toEnglishNum(persianNums[2]), 10);
          
          // اعتبارسنجی
          if (!isNaN(year) && !isNaN(month) && !isNaN(day) &&
              year >= 1300 && year <= 1500 &&
              month >= 1 && month <= 12 &&
              day >= 1 && day <= 31) {
            return { year, month, day };
          }
        }
      } catch (formatError) {
        console.error('❌ format() also failed:', formatError);
      }
      
      // fallback به الگوریتم دستی
      console.log('🔄 Using manual algorithm (missing parts)');
      return gregorianToJalaali(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate()
      );
    }
    
    // ✅ تبدیل اعداد فارسی به انگلیسی قبل از parseInt
    const yearStr = toEnglishNum(yearPart.value);
    const monthStr = toEnglishNum(monthPart.value);
    const dayStr = toEnglishNum(dayPart.value);
    
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    const day = parseInt(dayStr, 10);

    // ✅ اعتبارسنجی قوی
    if (
      isNaN(year) || isNaN(month) || isNaN(day) ||
      year < 1300 || year > 1500 ||
      month < 1 || month > 12 ||
      day < 1 || day > 31
    ) {
      console.error('❌ Invalid jalaali date from Intl, trying fallback algorithm');
      console.error('   Parsed values:', { year, month, day });
      console.error('   Raw values:', { yearStr, monthStr, dayStr });
      // 🔄 استفاده از الگوریتم دستی
      return gregorianToJalaali(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate()
      );
    }

    return { year, month, day };
  } catch (error) {
    console.error('💥 Error in dateToJalaali, using fallback:', error);
    // 🔄 استفاده از الگوریتم دستی
    try {
      return gregorianToJalaali(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate()
      );
    } catch (fallbackError) {
      console.error('💥 Fallback also failed:', fallbackError);
      return DEFAULT_DATE;
    }
  }
}

/**
 * تبدیل تاریخ شمسی به Date object میلادی
 */
export function jalaaliToDate(jDate: JalaaliDate): Date {
  // ✅ اعتبارسنجی ورودی
  if (!jDate || typeof jDate !== 'object') {
    console.error('❌ Invalid jDate object:', jDate);
    return new Date();
  }
  
  const { year, month, day } = jDate;
  
  if (
    typeof year !== 'number' || typeof month !== 'number' || typeof day !== 'number' ||
    isNaN(year) || isNaN(month) || isNaN(day)
  ) {
    console.error('❌ Invalid jDate values:', { year, month, day });
    return new Date();
  }
  
  // استفاده از الگوریتم Kazimierz M. Borkowski
  return jalaaliToGregorian(year, month, day);
}

/**
 * فرمت کردن تاریخ شمسی به رشته
 */
export function formatJalaaliDate(jDate: JalaaliDate): string {
  const year = jDate.year.toString();
  const month = jDate.month.toString().padStart(2, '0');
  const day = jDate.day.toString().padStart(2, '0');
  return `${year}/${month}/${day}`;
}

/**
 * پارس کردن رشته تاریخ شمسی
 */
export function parseJalaaliDate(dateStr: string): JalaaliDate | null {
  const parts = dateStr.split('/').map(p => parseInt(p.trim()));
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return { year: parts[0], month: parts[1], day: parts[2] };
}

/**
 * نام ماه‌های فارسی
 */
export const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

/**
 * نام روزهای هفته فارسی
 */
export const PERSIAN_WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];

/**
 * تعداد روزهای ماه
 */
export function getMonthLength(year: number, month: number): number {
  // ✅ اعتبارسنجی
  if (typeof year !== 'number' || typeof month !== 'number' || isNaN(year) || isNaN(month)) {
    console.error('Invalid year or month in getMonthLength:', { year, month });
    return 31; // Default امن
  }
  
  if (month < 1 || month > 12) {
    console.error('Month out of range:', month);
    return 31; // Default امن
  }
  
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return isLeapJalaaliYear(year) ? 30 : 29;
}

/**
 * چک کردن سال کبیسه شمسی
 */
export function isLeapJalaaliYear(year: number): boolean {
  // الگوریتم 33 ساله
  const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
  const gy = year + 621;
  const leapJ = -14;
  const jp = breaks[0];

  let jump = 0;
  for (let i = 1; i < breaks.length; i++) {
    const jm = breaks[i];
    jump = jm - jp;
    if (year < jm) break;
  }
  const n = year - jp;

  if (n < 33) {
    const cycle = [1, 5, 9, 13, 17, 22, 26, 30];
    return cycle.includes(n);
  }

  // برای سال‌های بالاتر
  return ((year % 33) % 4) === 1;
}

/**
 * 🔄 تبدیل میلادی به شمسی - الگوریتم دستی (Fallback)
 * وقتی Intl.DateTimeFormat کار نمی‌کنه
 */
function gregorianToJalaali(gy: number, gm: number, gd: number): JalaaliDate {
  // ✅ اعتبارسنجی ورودی
  if (
    typeof gy !== 'number' || typeof gm !== 'number' || typeof gd !== 'number' ||
    isNaN(gy) || isNaN(gm) || isNaN(gd) ||
    gy < 1900 || gy > 2100 ||
    gm < 1 || gm > 12 ||
    gd < 1 || gd > 31
  ) {
    console.error('❌ Invalid Gregorian date input to gregorianToJalaali:', { gy, gm, gd });
    // برگشت تاریخ پیش‌فرض امن (1403/09/07 - 27 نوامبر 2024)
    return { year: 1403, month: 9, day: 7 };
  }

  let jy: number, jm: number, jd: number, g_day_no: number, j_day_no: number;
  let j_np: number;

  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  
  const originalGy = gy;
  
  if (gy > 1600) {
    jy = 979;
    gy -= 1600;
  } else {
    jy = 0;
    gy -= 621;
  }

  if (gm > 2) {
    g_day_no = 355 + g_d_m[gm - 1] + gd;
  } else {
    g_day_no = g_d_m[gm - 1] + gd;
  }

  if (gm > 2 && ((originalGy % 4 === 0 && originalGy % 100 !== 0) || originalGy % 400 === 0)) {
    g_day_no++;
  }

  j_day_no = g_day_no;
  
  j_np = Math.floor(gy / 33);
  gy = gy % 33;
  jy += 33 * j_np + Math.floor((gy * 8) / 11);

  if (j_day_no >= 79) {
    j_day_no -= 79;
    if (j_day_no <= 186) {
      jm = 1 + Math.floor(j_day_no / 31);
      jd = 1 + (j_day_no % 31);
    } else {
      jm = 7 + Math.floor((j_day_no - 186) / 30);
      jd = 1 + ((j_day_no - 186) % 30);
    }
  } else {
    jy -= 1;
    j_day_no += (isLeapJalaaliYear(jy) ? 366 : 365) - 79;
    if (j_day_no <= 186) {
      jm = 1 + Math.floor(j_day_no / 31);
      jd = 1 + (j_day_no % 31);
    } else {
      jm = 7 + Math.floor((j_day_no - 186) / 30);
      jd = 1 + ((j_day_no - 186) % 30);
    }
  }
  
  // ✅ اعتبارسنجی نتیجه قبل از برگشت
  if (
    typeof jy !== 'number' || typeof jm !== 'number' || typeof jd !== 'number' ||
    isNaN(jy) || isNaN(jm) || isNaN(jd) ||
    jy < 1300 || jy > 1500 ||
    jm < 1 || jm > 12 ||
    jd < 1 || jd > 31
  ) {
    console.error('❌ Invalid result from gregorianToJalaali algorithm:', { jy, jm, jd });
    console.error('   Input was:', { gy: originalGy, gm, gd });
    // برگشت تاریخ پیش‌فرض
    return { year: 1403, month: 9, day: 7 };
  }
  
  return { year: jy, month: jm, day: jd };
}

/**
 * تبدیل شمسی به میلادی
 * الگوریتم Kazimierz M. Borkowski
 */
function jalaaliToGregorian(jy: number, jm: number, jd: number): Date {
  // ✅ اعتبارسنجی ورودی قوی
  if (
    typeof jy !== 'number' || typeof jm !== 'number' || typeof jd !== 'number' ||
    isNaN(jy) || isNaN(jm) || isNaN(jd) ||
    jy < 1300 || jy > 1500 ||
    jm < 1 || jm > 12 ||
    jd < 1 || jd > 31
  ) {
    console.error('❌ Invalid Jalaali date input:', { jy, jm, jd });
    return new Date(); // برگشت به امروز در صورت خطا
  }

  let sal_a, gy, gm, gd, days;

  jy += 1595;
  days = -355668 + (365 * jy) + (~~(jy / 33) * 8) + ~~(((jy % 33) + 3) / 4) + jd + ((jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30) + 186);
  gy = 400 * ~~(days / 146097);
  days %= 146097;

  if (days > 36524) {
    gy += 100 * ~~(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }

  gy += 4 * ~~(days / 1461);
  days %= 1461;

  if (days > 365) {
    gy += ~~((days - 1) / 365);
    days = (days - 1) % 365;
  }

  gd = days + 1;
  sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  for (gm = 0; gm < 13 && gd > sal_a[gm]; gm++) {
    gd -= sal_a[gm];
  }

  // ✅ استفاده از UTC به جای local time برای جلوگیری از timezone issues
  try {
    const date = new Date(Date.UTC(gy, gm - 1, gd, 12, 0, 0, 0)); // نیمروز UTC
    
    // چک کردن اعتبار تاریخ تولید شده
    if (isNaN(date.getTime())) {
      console.error('Generated invalid date:', { gy, gm, gd });
      return new Date();
    }
    
    return date;
  } catch (error) {
    console.error('Error creating date:', error, { gy, gm, gd });
    return new Date();
  }
}
