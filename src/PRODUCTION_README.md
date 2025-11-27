# 🎨 Loris Studio OS

<div dir="rtl">

سیستم مدیریت یکپارچه و حرفه‌ای برای استودیوهای خلاق - شامل مدیریت پروژه، CRM، امور مالی و منابع انسانی

</div>

---

## ✨ ویژگی‌های کلیدی

<div dir="rtl">

### 📊 داشبورد جامع
- نمایش آمار و KPI های مهم
- نمودارهای تعاملی با Recharts
- نمای کلی پروژه‌ها، مالی و تیم
- تقویم فارسی یکپارچه

### 🚀 مدیریت پروژه
- نمای لیست و Kanban
- سیستم Task Management پیشرفته
- پیگیری پیشرفت پروژه
- مدیریت فایل‌ها و اسناد
- Timeline و Roadmap

### 💼 CRM
- مدیریت مشتریان
- پیگیری فرصت‌های فروش
- تاریخچه تعاملات
- یادداشت‌ها و پیگیری‌ها

### 💰 مدیریت مالی
- صورت‌حساب‌ها و فاکتورها
- پرداخت‌ها و دریافت‌ها
- قراردادها
- گزارش‌های مالی

### 👥 منابع انسانی
- مدیریت اعضای تیم
- حقوق و دستمزد
- گزارش کارکرد
- مدیریت مرخصی

### 💡 ایده‌ها و محصولات
- بانک ایده‌ها
- مدیریت محصولات
- پیگیری پیشرفت

### 📅 جلسات و رویدادها
- تقویم فارسی کامل
- یادآوری هوشمند
- مدیریت جلسات

</div>

---

## 🛠 تکنولوژی‌ها

<div dir="rtl">

- **Frontend:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4
- **Database:** Supabase (PostgreSQL)
- **Storage:** Dual Storage (Supabase + localStorage)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Notifications:** Sonner Toast
- **Date:** Jalali Calendar (date-fns-jalali)

</div>

---

## 🚀 نصب و راه‌اندازی

<div dir="rtl">

### پیش‌نیازها

```bash
Node.js 18+ 
npm یا yarn یا pnpm
حساب Supabase (رایگان)
```

### نصب

```bash
# Clone کردن پروژه
git clone https://github.com/YOUR_USERNAME/loris-studio-os.git
cd loris-studio-os

# نصب وابستگی‌ها
npm install

# کپی فایل محیطی
cp .env.example .env
```

### تنظیم Supabase

1. یک پروژه جدید در [Supabase](https://supabase.com) بساز
2. از قسمت Settings > API کلید‌ها رو کپی کن
3. فایل `.env` رو ویرایش کن:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. در SQL Editor فایل‌های schema رو اجرا کن (موجود در پوشه پروژه)

### اجرای پروژه

```bash
# Development
npm run dev

# Production Build
npm run build

# Preview Production
npm run preview
```

پروژه روی `http://localhost:3000` اجرا میشه.

</div>

---

## 📁 ساختار پروژه

```
loris-studio-os/
├── src/
│   ├── components/          # کامپوننت‌های React
│   │   ├── ui/             # کامپوننت‌های UI پایه
│   │   └── figma/          # کامپوننت‌های Figma
│   ├── contexts/           # Context API (Toast, Confirm)
│   ├── lib/                # کتابخانه‌ها و helpers
│   │   ├── supabase.ts    # کلاینت و توابع Supabase
│   │   └── storage.ts     # مدیریت localStorage
│   ├── utils/              # توابع کمکی
│   │   ├── date.ts        # تبدیل تاریخ شمسی
│   │   └── jalaali.ts     # محاسبات تقویم جلالی
│   ├── types/              # TypeScript Types
│   ├── styles/             # استایل‌های CSS
│   ├── App.tsx             # کامپوننت اصلی
│   └── main.tsx           # Entry Point
├── public/                 # فایل‌های استاتیک
├── .env                    # متغیرهای محیطی
├── index.html             # HTML اصلی
├── package.json           # وابستگی‌ها
├── tsconfig.json          # تنظیمات TypeScript
└── vite.config.ts         # تنظیمات Vite
```

---

## 🎨 طراحی و رابط کاربری

<div dir="rtl">

### تم

- **سبک:** iOS Dark Mode
- **رنگ‌ها:** 
  - سرمه‌ای تیره (#0A1628)
  - فیروزه‌ای/تیل (#14B8A6)
  - خاکستری تیره (#1E293B)
- **فونت:** Vazirmatn (فارسی)
- **Direction:** RTL

### طراحی Responsive

- Desktop: 1920px+
- Tablet: 768px - 1919px
- Mobile: 320px - 767px

</div>

---

## 🗄 دیتابیس Schema

<div dir="rtl">

### جداول اصلی

- `projects` - پروژه‌ها
- `tasks` - وظایف
- `customers` - مشتریان
- `contracts` - قراردادها
- `payments` - پرداخت‌ها
- `team_members` - اعضای تیم
- `salaries` - حقوق
- `work_reports` - گزارش کار
- `meetings` - جلسات
- `ideas` - ایده‌ها
- `products` - محصولات
- `project_files` - فایل‌های پروژه

فایل‌های SQL در پوشه اصلی پروژه موجود هستند.

</div>

---

## 🔐 احراز هویت

<div dir="rtl">

سیستم از Dual Authentication استفاده می‌کنه:

1. **Supabase Auth:** برای محیط production
2. **Local Users:** برای توسعه و تست (در `lib/defaultUsers.ts`)

### کاربران پیش‌فرض (Local):

- **Admin:** admin@loris.studio / password: admin123
- **User:** user@loris.studio / password: user123

</div>

---

## 📦 Dual Storage System

<div dir="rtl">

پروژه از سیستم Dual Storage استفاده می‌کنه که به صورت هوشمند بین Supabase و localStorage جابجا میشه:

- اگه جداول Supabase موجود باشن → از Supabase
- اگه جداول وجود نداشته باشن → از localStorage
- فیلدهای اضافی (avatar, bio, skills) در localStorage

این سیستم اجازه میده بدون نیاز به دیتابیس هم کار کنی.

</div>

---

## 🚀 Deploy

<div dir="rtl">

### Vercel (توصیه می‌شود)

```bash
# نصب Vercel CLI
npm i -g vercel

# Deploy
vercel
```

یا:

1. Push به GitHub
2. Import در Vercel Dashboard
3. Set کردن Environment Variables
4. Deploy!

### Netlify

مشابه Vercel - فقط Build command: `npm run build` و Publish directory: `dist`

### هاست معمولی

```bash
npm run build
# محتویات dist رو آپلود کن
```

مستندات کامل در `DEPLOYMENT_GUIDE.md`

</div>

---

## 🔧 تنظیمات پیشرفته

<div dir="rtl">

### متغیرهای محیطی

```env
# Supabase
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Optional: Custom Settings
VITE_APP_NAME=Loris Studio OS
VITE_APP_VERSION=1.0.0
```

### سفارشی‌سازی تم

فایل `src/styles/globals.css` رو ویرایش کن:

```css
:root {
  --color-primary: 210 100% 12%;      /* سرمه‌ای */
  --color-accent: 174 72% 56%;        /* فیروزه‌ای */
  --color-background: 222 47% 11%;    /* پس‌زمینه */
}
```

</div>

---

## 🤝 مشارکت

<div dir="rtl">

1. Fork کن
2. یک branch بساز (`git checkout -b feature/amazing-feature`)
3. Commit کن (`git commit -m 'Add some amazing feature'`)
4. Push کن (`git push origin feature/amazing-feature`)
5. یک Pull Request باز کن

</div>

---

## 📝 لایسنس

<div dir="rtl">

MIT License - برای استفاده شخصی و تجاری آزاد هستید.

</div>

---

## 📞 پشتیبانی

<div dir="rtl">

- **وب‌سایت:** [loris.studio](https://loris.studio)
- **ایمیل:** info@loris.studio
- **گیت‌هاب:** [github.com/loris-studio](https://github.com/loris-studio)

</div>

---

## 🙏 تشکر

<div dir="rtl">

- [React](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase](https://supabase.com)
- [Lucide Icons](https://lucide.dev)
- [Recharts](https://recharts.org)

</div>

---

<div dir="rtl" align="center">

**ساخته شده با ❤️ توسط لوریس استودیو**

[⭐ Star کن](https://github.com/loris-studio/loris-studio-os) | [🐛 گزارش باگ](https://github.com/loris-studio/loris-studio-os/issues) | [💡 پیشنهاد ویژگی](https://github.com/loris-studio/loris-studio-os/issues)

</div>
