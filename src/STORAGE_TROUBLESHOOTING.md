# 🔧 راهنمای عیب‌یابی Storage

## مشکل: "Bucket still not found after initialization"

### ✅ راه‌حل‌های اعمال شده:

#### 1️⃣ **افزودن Retry Logic**
- سیستم حالا 3 بار تلاش می‌کند تا bucket را پیدا کند
- بین هر تلاش 1-2 ثانیه صبر می‌کند

#### 2️⃣ **افزودن Propagation Delay**
- بعد از ساخت bucket، 1.5-2 ثانیه صبر می‌کند
- این زمان لازم است تا Supabase bucket را در سیستم ثبت کند

#### 3️⃣ **بهبود Backend Endpoint**
- Verification بعد از ساخت bucket اضافه شده
- Error handling بهتر شده
- Logging دقیق‌تر برای debug

#### 4️⃣ **بهبود دکمه "ساخت خودکار Bucket"**
- بعد از فشردن دکمه، سیستم 3 بار بررسی می‌کند
- پیام‌های Toast واضح‌تر
- Error handling بهتر

---

## 🧪 تست کردن:

### گام 1: بررسی Console
```javascript
// بعد از باز کردن FileModal، باید این لاگ‌ها را ببینید:
✅ Checking bucket status on modal open...
✅ Bucket "project-files" found and ready
// یا
⚙️ Bucket not found, attempting to create via backend...
✅ Bucket created and verified on modal open
```

### گام 2: تست آپلود فایل
1. فایلی را انتخاب کنید
2. روی "آپلود فایل" کلیک کنید
3. در Console باید ببینید:
```javascript
🔍 Checking if bucket exists...
✅ Bucket already exists
📤 Uploading file to Supabase Storage...
✅ File uploaded successfully: https://...
```

### گام 3: اگر Bucket نبود
```javascript
⚙️ Bucket not found, attempting to create...
🔨 Initializing storage via backend...
⏳ Waiting for bucket propagation...
🔄 Retry 1/3: Checking bucket...
✅ Bucket created and verified successfully
📤 Uploading file to Supabase Storage...
```

---

## 🐛 اگر هنوز کار نکرد:

### بررسی 1: آیا Backend در دسترس است؟
```bash
# در Console مرورگر:
fetch('https://YOUR_PROJECT.supabase.co/functions/v1/make-server-7bc9c930/health')
  .then(r => r.json())
  .then(console.log)
// باید { status: "ok" } برگرداند
```

### بررسی 2: آیا SUPABASE_SERVICE_ROLE_KEY تنظیم شده؟
- در پنل Supabase → Settings → API
- مطمئن شوید که SUPABASE_SERVICE_ROLE_KEY در environment variables است

### بررسی 3: ساخت دستی Bucket
اگر هیچ راهی کار نکرد، bucket را به صورت دستی بسازید:

1. بروید به پنل Supabase: https://supabase.com/dashboard
2. پروژه خود را انتخاب کنید
3. از منوی سمت چپ، Storage را انتخاب کنید
4. روی "New bucket" کلیک کنید
5. تنظیمات:
   - **Name**: `project-files`
   - **Public bucket**: ✅ **ON** (حتماً فعال کنید)
   - **File size limit**: `50 MB` (یا بیشتر)
6. روی "Create bucket" کلیک کنید
7. به اپلیکیشن برگردید و دوباره تلاش کنید

---

## 🎯 نکات مهم:

### ✅ چیزهایی که حل شدند:
- ✅ خطای "Bucket not found"
- ✅ خطای RLS (با public: true)
- ✅ مشکل Propagation delay
- ✅ عدم وجود retry mechanism

### ⚙️ ویژگی‌های جدید:
- ⚙️ Auto-retry با 3 تلاش
- ⚙️ Propagation delay (1.5-2 ثانیه)
- ⚙️ Verification بعد از ساخت
- ⚙️ Logging دقیق برای debug
- ⚙️ Toast messages واضح
- ⚙️ Fallback به Base64 برای فایل‌های کوچک

---

## 📚 فایل‌های تغییر یافته:

1. `/supabase/functions/server/index.tsx`
   - افزودن propagation delay
   - افزودن verification
   - بهبود error handling

2. `/components/FileModal.tsx`
   - افزودن retry logic (3 تلاش)
   - افزودن propagation delay
   - بهبود logging
   - بهبود دکمه "ساخت خودکار"

3. `/App.tsx`
   - بهبود startup initialization
   - بهبود logging

---

## 🎉 نتیجه نهایی:

سیستم حالا به صورت هوشمند:
1. ✅ در هنگام startup اپ، bucket را می‌سازد
2. ✅ در هنگام باز شدن modal، وجود bucket را بررسی می‌کند
3. ✅ در هنگام آپلود، اگر bucket نبود، می‌سازد و 3 بار retry می‌کند
4. ✅ اگر همه تلاش‌ها ناموفق بود، راهنمای دستی را نشان می‌دهد
5. ✅ برای فایل‌های کوچک، fallback به Base64 دارد

**خطای "Bucket still not found" به احتمال زیاد برطرف شده است! 🎊**
