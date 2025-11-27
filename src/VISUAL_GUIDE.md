# 📸 راهنمای تصویری - قدم به قدم

## 🎯 هدف: وصل کردن اپ به Supabase

---

## 📍 کجایی الان؟

```
❌ خطا می‌بینی:
"Cannot read properties of undefined (reading 'VITE_SUPABASE_URL')"

✅ هدف:
اپ رو به دیتابیس Supabase وصل کنی
```

---

## 🗺️ نقشه راه (3 مرحله):

```
1. Supabase Dashboard  →  2. کپی اطلاعات  →  3. جایگذاری در کد
   (1 دقیقه)              (30 ثانیه)            (1 دقیقه)
```

---

## 📋 مرحله 1: ورود به Supabase

### 1.1 باز کن:
```
https://supabase.com/dashboard
```

### 1.2 صفحه‌ای که می‌بینی:
```
┌─────────────────────────────────────────┐
│  Supabase                         [کاربر] │
├─────────────────────────────────────────┤
│                                          │
│  Your projects                           │
│                                          │
│  ┌──────────────┐  ┌──────────────┐    │
│  │ پروژه شما     │  │  + New       │    │
│  │              │  │  Project     │    │
│  └──────────────┘  └──────────────┘    │
│                                          │
└─────────────────────────────────────────┘
```

### 1.3 کلیک کن روی پروژه‌ات

---

## 📋 مرحله 2: رفتن به تنظیمات

### 2.1 منوی سمت چپ:
```
┌──────────────────┐
│ 🏠 Home          │
│ 📊 Table Editor  │
│ 🔍 SQL Editor    │
│ 🔐 Auth          │
│ 💾 Storage       │
│ ...              │
│ ⚙️  Settings  ← کلیک کن اینجا!
└──────────────────┘
```

### 2.2 زیرمنوی Settings:
```
Settings
  ├─ General
  ├─ API          ← کلیک کن اینجا!
  ├─ Database
  └─ ...
```

---

## 📋 مرحله 3: کپی کردن اطلاعات

### 3.1 صفحه API:

```
┌───────────────────────────────────────────────┐
│ API Settings                                   │
├───────────────────────────────────────────────┤
│                                                │
│ Configuration                                  │
│                                                │
│ Project URL                                    │
│ ┌─────────────────────────────────────────┐  │
│ │ https://xxxxxxxxxxxxx.supabase.co       │  │
│ └─────────────────────────────────────────┘  │
│                                      [Copy]    │
│                                                │
│ Project API keys                               │
│                                                │
│ anon                                           │
│ public                                         │
│ ┌─────────────────────────────────────────┐  │
│ │ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... │  │
│ └─────────────────────────────────────────┘  │
│                              [Reveal] [Copy]   │
│                                                │
└───────────────────────────────────────────────┘
```

### 3.2 کپی کن:

**الف) Project URL:**
```
https://xxxxxxxxxxxxx.supabase.co
```
👆 این کامل رو کپی کن (با https://)

**ب) anon public key:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3M...
```
👆 این کامل رو کپی کن (خیلی بلنده!)

⚠️ **اگه مخفیه، روی [Reveal] کلیک کن اول!**

---

## 📋 مرحله 4: قرار دادن در کد

### 4.1 باز کن این فایل:
```
📁 پروژه شما
  └─ 📁 lib
      └─ 📄 supabase.ts  ← این رو باز کن!
```

### 4.2 پیدا کن:
```typescript
// خط 8 و 9:
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
```

### 4.3 عوض کن با اطلاعات واقعی:

```typescript
// ❌ BEFORE (قبل):
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';

// ✅ AFTER (بعد):
const supabaseUrl = 'https://abcdefgh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MTIzNDU2NzgsImV4cCI6MTkyNzkyMTY3OH0.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk';
```

### 4.4 نکات مهم:
```
✅ حتماً ' ' رو نگه دار (داخل single quote)
✅ کل URL رو کپی کن (شامل https://)
✅ کل Key رو کپی کن (خیلی بلنده!)
✅ نقطه ویرگول ; رو نگه دار
```

---

## 📋 مرحله 5: ذخیره و تست

### 5.1 ذخیره کن:
```
Ctrl+S  یا  Cmd+S
```

### 5.2 صفحه خودش Refresh می‌شه

### 5.3 چک کن:
```
✅ خطا نداره؟
✅ برو بخش CRM
✅ لیست مشتریان رو می‌بینی؟
```

---

## ✅ موفق شدی!

اگه همه چی درست باشه، باید:
1. ✅ هیچ خطایی نبینی
2. ✅ بتونی برو بخش CRM
3. ✅ لیست 5 مشتری تستی رو ببینی
4. ✅ دکمه "مشتری جدید" کار کنه

---

## ❌ اگه باز خطا می‌ده:

### خطا 1: همون ارور قبلی
```
✅ مطمئن شو که فایل رو Save کردی
✅ مطمئن شو که ' ' رو قرار دادی
```

### خطا 2: "Invalid API key"
```
✅ مطمئن شو از anon public استفاده کردی
✅ مطمئن شو کل Key رو کپی کردی
```

### خطا 3: "Failed to fetch"
```
✅ مطمئن شو URL با https:// شروع میشه
✅ چک کن پروژه Supabase Paused نباشه
```

---

## 🆘 هنوز گیر کردی؟

بهم بگو:
1. "پیدا نکردم"
2. "فایل کجاست"
3. "باز خطا می‌ده"

عکس بگیر و بفرست (بدون افشای اطلاعات!)

کمکت می‌کنم! 💪

---

## 🎉 بعد از موفقیت:

می‌تونی:
- ✅ مشتری اضافه کنی
- ✅ مشتری ویرایش کنی
- ✅ مشتری حذف کنی
- ✅ آمار واقعی رو ببینی

**موفق باشی!** 🚀
