# ⚡ تنظیم سریع Environment Variables

## 🎯 کار فوری:

### گام 1: پیدا کردن اطلاعات Supabase

برو به این آدرس (پروژه خودت):
```
https://supabase.com/dashboard/project/[PROJECT_ID]/settings/api
```

### گام 2: کپی کردن اطلاعات

دو چیز نیاز داری:

**1. Project URL:**
```
در بخش "Configuration" → "Project URL"
مثال: https://abcdefgh.supabase.co
```

**2. Anon Key:**
```
در بخش "Project API keys" → "anon public"
شروع می‌شه با: eyJhbGciOiJIUzI1NiIs...
```

### گام 3: ویرایش فایل `.env`

باز کن فایل `.env` و این دو خط رو پر کن:

```env
VITE_SUPABASE_URL=https://[YOUR-PROJECT].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci[REST-OF-YOUR-KEY]
```

### گام 4: Refresh

بعد از ذخیره:
- صفحه رو Refresh کن (F5)
- یا اگه Development Server داری، Restart کن

---

## ✅ بررسی:

اگه درست تنظیم شده باشه:
- ✅ خطا نمی‌بینی
- ✅ می‌تونی برای بخش CRM
- ✅ لیست مشتریان رو می‌بینی

---

## 📝 نمونه `.env` کامل:

```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxMjM0NTY3OCwiZXhwIjoxOTI3OTIxNjc4fQ.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-
```

(این یه نمونه است، از اطلاعات واقعی خودت استفاده کن!)

---

## ⚠️ نکات امنیتی:

- ✅ فایل `.env` در `.gitignore` قرار داره (Safe)
- ✅ کلید `anon public` برای Frontend مناسبه
- ❌ کلید `service_role` رو استفاده نکن!

---

## 🔥 حالا آماده‌ای!

بعد از تنظیم، برو سراغ اپ و لذت ببر! 🚀
