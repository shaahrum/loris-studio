# 🚀 شروع کنیم!

## ❌ خطای الان:
```
Cannot read properties of undefined (reading 'VITE_SUPABASE_URL')
```

## ✅ راه حل (فقط 3 دقیقه):

---

## مرحله 1️⃣: برو Supabase Dashboard

کلیک کن روی این لینک:
👉 **https://supabase.com/dashboard**

---

## مرحله 2️⃣: انتخاب پروژه

- روی پروژه‌ات کلیک کن
- بعد از منوی سمت چپ، برو:
  ```
  ⚙️ Settings → API
  ```

---

## مرحله 3️⃣: کپی کردن اطلاعات

در این صفحه، دو چیز نیاز داری:

### الف) Project URL
```
Configuration
  Project URL
  https://xxxxxxxxxxxxx.supabase.co  [Copy]
```
**👆 این رو کپی کن!**

### ب) Anon Key
```
Project API keys
  anon
  public
  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  [Reveal] [Copy]
```
**👆 این رو کپی کن! (اگه مخفیه، روی Reveal کلیک کن)**

---

## مرحله 4️⃣: قرار دادن در کد

### الان باز کن این فایل:
```
📁 lib/supabase.ts
```

### پیدا کن این دو خط:
```typescript
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
```

### عوضشون کن با اطلاعات واقعی:
```typescript
const supabaseUrl = 'https://xxxxxxxxxxxxx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

**⚠️ حتماً ' ' رو نگه دار! (داخل کوتیشن قرار بده)**

---

## مرحله 5️⃣: ذخیره

- فایل رو Save کن (Ctrl+S)
- صفحه باید خودش Refresh بشه

---

## ✅ تست کن!

الان باید:
1. ✅ خطا نبینی
2. ✅ برو بخش CRM
3. ✅ لیست مشتریان رو ببینی

---

## 📸 مثال واقعی:

```typescript
// ❌ قبل (اشتباه):
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';

// ✅ بعد (درست):
const supabaseUrl = 'https://abcdefghijklmnop.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxMjM0NTY3OCwiZXhwIjoxOTI3OTIxNjc4fQ.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk';
```

---

## 🆘 کمک!

### اگه نمی‌دونی کجا برای:
1. عکس از صفحه Settings → API بگیر
2. بفرست بهم (بدون انکه کلیدها معلوم باشه)
3. کمکت می‌کنم!

### اگه باز خطا می‌ده:
- مطمئن شو که ' ' رو قرار دادی
- مطمئن شو که کل URL رو کپی کردی (با https://)
- مطمئن شو که کل Key رو کپی کردی

---

## 🎯 خلاصه:

```
1. Dashboard: https://supabase.com/dashboard
2. Settings → API
3. کپی: Project URL
4. کپی: anon public key
5. باز کن: lib/supabase.ts
6. جایگذاری کن
7. Save کن
8. ✅ آماده!
```

---

**الان برو و اطلاعات رو جایگذاری کن!** 🚀  
**بعد بهم بگو: "درست شد!" یا "باز خطا می‌ده"** 💪
