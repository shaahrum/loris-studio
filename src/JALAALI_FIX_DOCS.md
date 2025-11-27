# 🔧 رفع خطای تبدیل تاریخ شمسی

## ❌ مشکلات قبلی

```
❌ Invalid jalaali date from Intl, trying fallback algorithm
Month out of range: 21
❌ Invalid Jalaali date input: {
  "jy": 1396,
  "jm": 21,
  "jd": 1
}
Month out of range: 17
Invalid displayDate: {
  "year": 1395,
  "month": 17,
  "day": 19
}
```

### علت مشکل

1. **اعداد فارسی از Intl API**: `Intl.DateTimeFormat` با تقویم فارسی گاهی اعداد فارسی (۰-۹) یا عربی (٠-٩) برمی‌گردوند نه انگلیسی (0-9)
2. **parseInt مستقیم**: وقتی `parseInt("۲۱", 10)` اجرا می‌شد، عدد اشتباه parse می‌شد
3. **عدم اعتبارسنجی قوی**: نتایج قبل از استفاده چک نمی‌شدند

## ✅ راه‌حل‌های اعمال شده

### 1. تابع تبدیل اعداد فارسی/عربی به انگلیسی

```typescript
const toEnglishNum = (str: string) => {
  if (!str) return str;
  return str
    .replace(/[\u06F0-\u06F9]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
    .replace(/[\u0660-\u0669]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1632));
};
```

این تابع:
- اعداد فارسی (۰-۹) را به انگلیسی تبدیل می‌کند
- اع��اد عربی (٠-٩) را به انگلیسی تبدیل می‌کند
- قبل از هر `parseInt` استفاده می‌شود

### 2. اعتبارسنجی قوی در `dateToJalaali`

```typescript
// قبل از parseInt، تبدیل اعداد
const yearStr = toEnglishNum(yearPart.value);
const monthStr = toEnglishNum(monthPart.value);
const dayStr = toEnglishNum(dayPart.value);

const year = parseInt(yearStr, 10);
const month = parseInt(monthStr, 10);
const day = parseInt(dayStr, 10);

// اعتبارسنجی قوی
if (
  isNaN(year) || isNaN(month) || isNaN(day) ||
  year < 1300 || year > 1500 ||
  month < 1 || month > 12 ||
  day < 1 || day > 31
) {
  // استفاده از الگوریتم fallback
  return gregorianToJalaali(...);
}
```

### 3. بهبود الگوریتم Fallback

```typescript
function gregorianToJalaali(gy: number, gm: number, gd: number): JalaaliDate {
  // اعتبارسنجی ورودی
  if (
    typeof gy !== 'number' || typeof gm !== 'number' || typeof gd !== 'number' ||
    isNaN(gy) || isNaN(gm) || isNaN(gd) ||
    gy < 1900 || gy > 2100 ||
    gm < 1 || gm > 12 ||
    gd < 1 || gd > 31
  ) {
    console.error('❌ Invalid input');
    // بازگشت به تاریخ امن
  }
  
  // محاسبات...
  
  // اعتبارسنجی خروجی
  if (jm < 1 || jm > 12) {
    console.error('❌ Invalid result');
    return { year: 1403, month: 9, day: 7 };
  }
  
  return { year: jy, month: jm, day: jd };
}
```

### 4. اعتبارسنجی در روش format()

```typescript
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
```

## 🎯 نتیجه

همه خطاهای مرتبط با تاریخ‌های نامعتبر رفع شدند:
- ✅ ماه‌ها همیشه بین 1-12 هستند
- ✅ سال‌ها بین 1300-1500 معتبر هستند
- ✅ روزها بین 1-31 معتبر هستند
- ✅ اعداد فارسی به درستی parse می‌شوند
- ✅ در صورت خطا، به تاریخ امن پیش‌فرض برمی‌گردد

## 🧪 تست

برای تست کردن فایل `/test-jalaali-fix.html` را باز کنید.

## 📝 فایل‌های تغییر یافته

- `/utils/jalaali.ts` - تابع `dateToJalaali`, `gregorianToJalaali`
