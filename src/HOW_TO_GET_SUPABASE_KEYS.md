# 🔑 راهنمای پیدا کردن اطلاعات Supabase

## ❌ خطای فعلی:
```
Cannot read properties of undefined (reading 'VITE_SUPABASE_URL')
```

**دلیل:** متغیرهای محیطی تنظیم نشدن!

---

## ✅ راه حل (5 دقیقه):

### مرحله 1️⃣: رفتن به تنظیمات Supabase

1. برو به: https://supabase.com/dashboard
2. روی پروژه‌ات کلیک کن
3. از منوی سمت چپ، برو به:
   ```
   ⚙️ Settings (تنظیمات)
   → API
   ```

---

### مرحله 2️⃣: کپی کردن Project URL

در صفحه API، بخش **"Project URL"** رو پیدا کن:

```
Configuration
  Project URL
  https://xxxxxxxxxxxxx.supabase.co
  [Copy]
```

**این URL رو کپی کن!** 📋

---

### مرحله 3️⃣: کپی کردن API Key

در همون صفحه، بخش **"Project API keys"** رو پیدا کن:

```
Project API keys
  anon public
  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS...
  [Reveal] [Copy]
```

**اگه مخفی هست، روی "Reveal" کلیک کن، بعد کپی کن!** 📋

⚠️ **مهم:** کلید **anon public** رو کپی کن، نه service_role!

---

### مرحله 4️⃣: قرار دادن در فایل `.env`

1. تو Figma Make، فایل `.env` رو باز کن
2. اطلاعات رو جایگزین کن:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**جای `YOUR_PROJECT_URL_HERE` و `YOUR_ANON_KEY_HERE` رو با اطلاعات واقعیت عوض کن!**

---

### مرحله 5️⃣: Refresh کردن صفحه

بعد از ذخیره فایل `.env`:
1. صفحه رو Refresh کن (F5)
2. یا Restart کن Preview رو

✅ **الان باید کار کنه!**

---

## 📸 تصویر کمکی:

در صفحه Settings → API باید ببینی:

```
┌─────────────────────────────────────┐
│ Configuration                        │
│                                      │
│ Project URL                          │
│ https://xxx.supabase.co      [Copy] │
│                                      │
│ Project API keys                     │
│                                      │
│ anon                                 │
│ public                               │
│ eyJhbGci...              [Reveal]    │
│                                      │
│ service_role ⚠️                      │
│ secret (این رو استفاده نکن!)        │
└─────────────────────────────────────┘
```

---

## ✅ چک کردن:

بعد از تنظیم، باید:
1. خطا نبینی
2. برو بخش CRM
3. لیست مشتریان رو ببینی!

---

## ❌ اگه باز خطا می‌ده:

### خطا 1: هنوز همون ارور
➡️ مطمئن شو که دقیقاً فایل `.env` رو ذخیره کردی
➡️ Refresh کن صفحه رو

### خطا 2: Invalid API key
➡️ مطمئن شو از **anon public** استفاده کردی، نه service_role

### خطا 3: Failed to fetch
➡️ مطمئن شو URL درست کپی شده (با https://)
➡️ چک کن که پروژه Supabase Paused نباشه

---

## 🆘 کمک بیشتر؟

اگه گیر کردی:
1. عکس از صفحه Settings → API بگیر (بدون افشای کلیدها!)
2. یا بگو چه خطایی می‌ده
3. کمکت می‌کنم! 💪

---

## 🎯 خلاصه سریع:

```bash
1. supabase.com/dashboard
2. پروژه‌ات → Settings → API
3. کپی: Project URL
4. کپی: anon public key
5. جایگذاری در .env
6. Refresh صفحه
7. ✅ کار کرد!
```
