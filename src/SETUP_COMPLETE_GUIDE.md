# 🚀 راهنمای کامل راه‌اندازی Loris Studio OS

## ✅ وضعیت فعلی سیستم

همه بخش‌های سیستم **کامل و به Supabase متصل** هستند:

### 📊 **بخش‌های کامل شده:**

1. ✅ **Dashboard (داشبورد)** - نمایش آمار و KPI‌ها از دیتابیس
2. ✅ **CRM (مشتریان)** - CRUD کامل + فیلتر + جستجو
3. ✅ **Projects (پروژه‌ها)** - CRUD کامل + Kanban + جستجو
4. ✅ **Meetings (جلسات)** - CRUD کامل + تقویم شمسی
5. ✅ **Finance (امور مالی)** - قراردادها + پرداخت‌ها + نمودارها
6. ✅ **Team (منابع انسانی)** - مدیریت اعضای تیم
7. ✅ **Ideas (ایده‌ها)** - CRUD کامل + اولویت‌بندی
8. ✅ **Products (محصولات)** - CRUD کامل + وضعیت‌ها
9. ✅ **Settings (تنظیمات)** - ذخیره اطلاعات سازمان + نوتیفیکیشن‌ها

---

## 🎯 راه‌اندازی در 3 مرحله

### مرحله 1️⃣: ساخت دیتابیس Supabase

1. **برو به Supabase Dashboard:**
   - آدرس: https://supabase.com/dashboard
   - پروژه خودت رو انتخاب کن

2. **باز کردن SQL Editor:**
   - از منوی سمت چپ، برو به **SQL Editor**
   - یا مستقیم: `https://supabase.com/dashboard/project/YOUR_PROJECT_ID/sql`

3. **اجرای فایل SQL:**
   - محتویات فایل `COMPLETE_DATABASE_SETUP.sql` رو کپی کن
   - توی SQL Editor پیست کن
   - دکمه **RUN** رو بزن
   - منتظر بمون تا با موفقیت اجرا بشه (حدود 10-15 ثانیه)

4. **چک کردن جداول:**
   - از منوی چپ، برو به **Table Editor**
   - باید 10 تا جدول ببینی:
     - ✅ customers
     - ✅ projects
     - ✅ tasks
     - ✅ team_members
     - ✅ meetings
     - ✅ contracts
     - ✅ payments
     - ✅ ideas
     - ✅ products
     - ✅ settings

---

### مرحله 2️⃣: کانفیگ کردن کدهای اتصال

فایل `/lib/supabase.ts` رو باز کن و مطمئن شو این دو خط پر شدن:

```typescript
const supabaseUrl = 'https://eewyzibbjncfuvzkgfay.supabase.co'; // ✅ پر شده
const supabaseAnonKey = 'eyJhbGci...'; // ✅ پر شده
```

**اگه خالی هستن:**
1. برو به: `https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api`
2. **Project URL** رو کپی کن → جایگزین `supabaseUrl` کن
3. **anon/public key** رو کپی کن → جایگزین `supabaseAnonKey` کن

---

### مرحله 3️⃣: تست سیستم

1. **رفرش کن صفحه رو** (F5)
2. **لاگین کن:**
   - هر ایمیل و پسورد دلخواه
   - فعلاً mock login هست (بدون احراز هویت واقعی)
3. **تست کن همه بخش‌ها رو:**
   - ✅ Dashboard → آمارها باید از دیتابیس بیاد
   - ✅ CRM → لیست مشتریان نمونه
   - ✅ پروژه‌ها → 3 پروژه نمونه
   - ✅ جلسات → تقویم شمسی با جلسات
   - ✅ امور مالی → قراردادها و پرداخت‌ها
   - ✅ تیم → اعضای تیم
   - ✅ ایده‌ها → ایده‌های نمونه
   - ✅ محصولات → محصولات نمونه
   - ✅ تنظیمات → اطلاعات سازمان

---

## 🎨 قابلیت‌های کامل شده

### 🔹 Dashboard
- نمایش KPI‌ها (پروژه‌های فعال، مشتریان، درآمد، جلسات امروز)
- نمودار پایپ‌لاین مشتریان (Pie Chart)
- لیست آخرین پروژه‌ها با progress bar
- دسترسی سریع به عملیات مهم

### 🔹 CRM (مشتریان)
- **CRUD کامل:** ایجاد، ویرایش، حذف، مشاهده
- **فیلتر بر اساس Stage:** qualification, proposal, negotiation, closed
- **جستجو:** در نام و شرکت
- **جزئیات مشتری:** اطلاعات کامل + تاریخچه
- **Modal شیک:** برای افزودن/ویرایش
- **Confirm Dialog:** قبل از حذف

### 🔹 Projects (پروژه‌ها)
- **دو نما:** List + Kanban Board
- **CRUD کامل:** با PersianDatePicker
- **فیلتر بر اساس Status**
- **جستجو:** در نام پروژه و مشتری
- **Drag & Drop:** در Kanban
- **جزئیات پروژه:** تسک‌ها + progress + timeline

### 🔹 Meetings (جلسات)
- **دو تب:** لیست + تقویم
- **تقویم شمسی کامل:** با الگوریتم دقیق
- **CRUD کامل:** با PersianDatePicker
- **نمایش جلسات روی تقویم**
- **کلیک روی روز:** نمایش جلسات آن روز
- **رنگ‌بندی:** امروز، جمعه، دارای جلسه

### 🔹 Finance (امور مالی)
- **قراردادها:** لیست + CRUD
- **پرداخت‌ها:** pending, paid, overdue
- **آمار:** کل درآمد، قراردادهای فعال، پرداخت‌های معلق
- **نمودار:** درآمد ماهیانه (Bar Chart)
- **تاریخ شمسی:** برای نمایش تاریخ‌ها

### 🔹 Team (منابع انسانی)
- **کارت‌های اعضا:** با avatar و اطلاعات
- **نقش‌ها:** manager, developer, designer, project-manager
- **اطلاعات تماس:** email, phone
- **پروژه‌ها:** تعداد پروژه‌های هر عضو

### 🔹 Ideas (ایده‌ها)
- **دسته‌بندی:** feature, product, improvement, research
- **وضعیت:** new, reviewing, approved, rejected, in-progress
- **اولویت:** low, medium, high
- **رأی‌گیری:** سیستم vote
- **CRUD کامل**

### 🔹 Products (محصولات)
- **وضعیت:** development, beta, live, deprecated
- **آمار:** تعداد کاربران، درآمد
- **ورژن:** version management
- **ویژگی‌ها:** features, technologies
- **CRUD کامل**

### 🔹 Settings (تنظیمات)
- **سه تب:**
  1. اطلاعات سازمان (نام، شناسه ملی، آدرس، تلفن، ایمیل)
  2. نوتیفیکیشن‌ها (toggle برای هر نوع)
  3. امنیت (تغییر رمز عبور)
- **ذخیره در دیتابیس:** با key-value structure
- **Toast نوتیفیکیشن:** بعد از ذخیره

---

## 🛠️ کامپوننت‌های مشترک

### ✅ PersianDatePicker
- تقویم شمسی کامل
- انتخاب تاریخ با کلیک
- دکمه "امروز"
- navigation ماه
- فرمت نمایش: "۶ آذر ۱۴۰۳"
- validation و error handling

### ✅ ToastContext
- نمایش پیام‌های success, error, warning, info
- انیمیشن ورود/خروج
- auto-dismiss بعد از 3 ثانیه
- stack کردن چند toast

### ✅ ConfirmContext
- دیالوگ تایید قبل از حذف
- Promise-based API
- انیمیشن و backdrop
- دکمه‌های تایید/لغو

---

## 📁 ساختار فایل‌ها

```
/
├── components/
│   ├── DashboardWithSupabase.tsx    ✅ داشبورد
│   ├── CRMListWithSupabase.tsx      ✅ لیست مشتریان
│   ├── CRMDetail.tsx                ✅ جزئیات مشتری
│   ├── ProjectsListWithSupabase.tsx ✅ لیست پروژه‌ها
│   ├── ProjectDetail.tsx            ✅ جزئیات پروژه
│   ├── ProjectKanban.tsx            ✅ کانبان پروژه‌ها
│   ├── CalendarView.tsx             ✅ تقویم جلسات
│   ├── FinanceWithSupabase.tsx      ✅ امور مالی
│   ├── TeamWithSupabase.tsx         ✅ تیم
│   ├── IdeasWithSupabase.tsx        ✅ ایده‌ها
│   ├── ProductsWithSupabase.tsx     ✅ محصولات
│   ├── SettingsWithSupabase.tsx     ✅ تنظیمات
│   ├── PersianDatePicker.tsx        ✅ تقویم شمسی
│   ├── CustomerModal.tsx            ✅ مودال مشتری
│   ├── ProjectModal.tsx             ✅ مودال پروژه
│   ├── MeetingModal.tsx             ✅ مودال جلسه
│   └── ...
├── contexts/
│   ├── ToastContext.tsx             ✅ سیستم نوتیفیکیشن
│   └── ConfirmContext.tsx           ✅ دیالوگ تایید
├── lib/
│   └── supabase.ts                  ✅ کانفیگ + helper functions
├── utils/
│   ├── jalaali.ts                   ✅ تبدیل تاریخ شمسی
│   └── date.ts                      ✅ helper های تاریخ
└── COMPLETE_DATABASE_SETUP.sql      ✅ SQL کامل دیتابیس
```

---

## 🔍 Troubleshooting

### ❌ مشکل: "داده‌ها لود نمی‌شن"
**راه حل:**
1. F12 → Console → چک کن ارور چیه
2. برو Supabase Dashboard → Table Editor
3. مطمئن شو جداول ساخته شدن
4. چک کن RLS policies فعال باشن

### ❌ مشکل: "تاریخ NaN نشون میده"
**راه حل:**
1. تاریخ‌ها باید به فرمت `YYYY-MM-DD` باشن
2. چک کن `PersianDatePicker` درست import شده
3. رفرش کن صفحه رو

### ❌ مشکل: "تقویم ارور میده"
**راه حل:**
1. چک کن `/utils/jalaali.ts` موجود باشه
2. `CalendarView` رو رفرش کن
3. Console رو چک کن

### ❌ مشکل: "Supabase URL یا Key نداره"
**راه حل:**
1. `/lib/supabase.ts` رو باز کن
2. از Supabase Dashboard کپی کن:
   - Project URL
   - anon/public key
3. جایگذاری کن و ذخیره کن

---

## 📊 داده‌های نمونه

فایل SQL شامل داده‌های نمونه برای همه جداوله:
- ✅ 3 مشتری
- ✅ 3 پروژه
- ✅ 4 عضو تیم
- ✅ 3 جلسه
- ✅ 2 قرارداد
- ✅ 3 پرداخت
- ✅ 3 ایده
- ✅ 3 محصول
- ✅ تنظیمات پیش‌فرض

**اگه می‌خوای همه رو پاک کنی:**
```sql
TRUNCATE TABLE customers, projects, tasks, team_members, meetings, 
  contracts, payments, ideas, products CASCADE;
```

---

## 🎉 تبریک! سیستم آماده است!

حالا می‌تونی:
1. ✅ مشتریان خودت رو اضافه کنی
2. ✅ پروژه‌هات رو مدیریت کنی
3. ✅ جلسات رو برنامه‌ریزی کنی
4. ✅ امور مالی رو کنترل کنی
5. ✅ تیم خودت رو مدیریت کنی
6. ✅ ایده‌هات رو ثبت کنی
7. ✅ محصولاتت رو ردیابی کنی

---

## 💡 نکات مهم

1. **همه چیز real-time هست** - تغییرات بلافاصله در دیتابیس ذخیره میشن
2. **Toast notifications** - برای همه عملیات موفق/ناموفق
3. **Confirm dialogs** - قبل از حذف هر چیزی
4. **تاریخ شمسی** - همه جا از تقویم شمسی استفاده میشه
5. **Responsive** - روی دسکتاپ، تبلت و موبایل کار می‌کنه
6. **Dark mode** - با طراحی مینیمال به سبک iOS

---

## 🚀 نسخه‌های بعدی

چیزهایی که می‌تونه اضافه بشه:
- [ ] احراز هویت واقعی (Supabase Auth)
- [ ] آپلود فایل (Supabase Storage)
- [ ] Real-time updates (Supabase Realtime)
- [ ] نوتیفیکیشن‌های Push
- [ ] Export به PDF/Excel
- [ ] چارت‌های پیشرفته‌تر
- [ ] تقویم Google Calendar integration
- [ ] Slack integration
- [ ] Email notifications

---

**ساخته شده با ❤️ برای Loris Studio**

v1.0.0 - آماده برای استفاده در production! 🎊
