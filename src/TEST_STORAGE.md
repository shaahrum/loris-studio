# 🧪 تست سیستم Storage

## چک‌لیست تست

### ✅ تست 1: Auto-Initialization در Startup
**هدف:** بررسی اینکه bucket به صورت خودکار در startup ساخته می‌شود

**مراحل:**
1. صفحه را Refresh کنید (`Ctrl+R` یا `Cmd+R`)
2. Console مرورگر را باز کنید (`F12`)
3. به دنبال این لاگ‌ها بگردید:

**✅ اگر bucket وجود دارد:**
```
🚀 Initializing storage on app startup...
✅ Storage auto-initialized: Bucket already exists
ℹ️ Bucket was already available
```

**✅ اگر bucket جدید ساخته شد:**
```
🚀 Initializing storage on app startup...
🔨 Creating new bucket "project-files"...
✅ Bucket "project-files" created successfully
🔍 Verification: Bucket is AVAILABLE
✅ Storage auto-initialized: Bucket created successfully
✅ Bucket created and verified
```

**❌ اگر خطا دارد:**
```
⚠️ Storage initialization failed: ...
💡 Storage will be initialized on first file upload
```
→ این مشکلی نیست! سیستم در زمان آپلود دوباره تلاش می‌کند.

---

### ✅ تست 2: باز کردن FileModal
**هدف:** بررسی اینکه modal به درستی bucket را چک می‌کند

**مراحل:**
1. به یک پروژه بروید (Projects → یک پروژه انتخاب کنید)
2. روی دکمه "افزودن فایل" کلیک کنید
3. Console را بررسی کنید:

**✅ باید ببینید:**
```
🔍 Checking bucket status on modal open...
✅ Bucket "project-files" found and ready
```

**یا:**
```
🔍 Checking bucket status on modal open...
⚙️ Bucket not found, attempting to create via backend...
🔨 Initializing storage via backend...
✅ Storage initialized: Bucket created successfully
✅ Bucket created and verified on modal open
```

---

### ✅ تست 3: آپلود فایل کوچک (< 100KB)
**هدف:** تست آپلود به Supabase Storage

**مراحل:**
1. در FileModal، یک فایل کوچک (مثلاً یک عکس کوچک) انتخاب کنید
2. روی "آپلود فایل" کلیک کنید
3. منتظر بمانید تا فایل آپلود شود

**✅ در Console باید ببینید:**
```
🔍 Checking if bucket exists...
✅ Bucket already exists
📤 Uploading file to Supabase Storage...
✅ File uploaded successfully: https://[project-id].supabase.co/storage/v1/object/public/project-files/...
✅ File uploaded to Supabase Storage
```

**✅ در UI باید ببینید:**
```
✅ فایل با موفقیت آپلود شد
```

---

### ✅ تست 4: آپلود فایل بزرگ (> 100KB)
**هدف:** تست آپلود فایل‌های بزرگ‌تر

**مراحل:**
1. یک فایل بزرگ‌تر (مثلاً یک PDF یا عکس با کیفیت بالا) انتخاب کنید
2. روی "آپلود فایل" کلیک کنید

**✅ باید همان نتیجه تست 3 را ببینید**

---

### ✅ تست 5: آپلود با لینک
**هدف:** تست آپلود با استفاده از URL

**مراحل:**
1. در FileModal، روی "افزودن لینک" کلیک کنید
2. یک URL وارد کنید (مثلاً: `https://example.com/file.pdf`)
3. نام فایل را وارد کنید
4. روی "آپلود فایل" کلیک کنید

**✅ باید ببینید:**
```
✅ فایل با موفقیت اضافه شد
```

---

### ✅ تست 6: دکمه "ساخت خودکار Bucket"
**هدف:** تست دکمه manual در صورت خطا

**⚠️ برای این تست باید bucket را حذف کنید:**
1. بروید به Supabase Dashboard: https://supabase.com/dashboard
2. پروژه خود را انتخاب کنید
3. Storage → project-files → سه نقطه → Delete bucket

**مراحل تست:**
1. سعی کنید فایلی آپلود کنید
2. اگر خطا داد، Dialog راهنما باز می‌شود
3. روی "ساخت خودکار Bucket" کلیک کنید
4. منتظر بمانید (حدود 5-10 ثانیه)

**✅ در Console باید ببینید:**
```
🔨 Initializing storage via backend...
✅ Storage initialized: Bucket created successfully
⏳ Retry 1/3: Bucket not found yet, waiting...
⏳ Retry 2/3: Bucket not found yet, waiting...
✅ Bucket verified and ready
```

**✅ در UI باید ببینید:**
```
ℹ️ در حال ساخت bucket...
ℹ️ در حال بررسی bucket...
✅ Bucket با موفقیت ساخته شد! حالا می‌توانید فایل آپلود کنید.
```

---

## 🐛 اگر مشکلی پیش آمد:

### مشکل 1: "Bucket still not found"
**راه‌حل:**
1. صبر کنید 10-15 ثانیه
2. صفحه را refresh کنید
3. دوباره تلاش کنید

اگر باز هم کار نکرد، bucket را دستی بسازید (مراحل در `/STORAGE_TROUBLESHOOTING.md`)

---

### مشکل 2: "Failed to initialize storage"
**بررسی کنید:**
1. آیا اتصال اینترنت دارید؟
2. آیا SUPABASE_SERVICE_ROLE_KEY تنظیم شده؟
3. آیا Backend endpoint در دسترس است؟

**تست Backend:**
```javascript
// در Console مرورگر:
fetch('https://YOUR_PROJECT.supabase.co/functions/v1/make-server-7bc9c930/health')
  .then(r => r.json())
  .then(console.log)
```

باید برگرداند: `{ status: "ok" }`

---

### مشکل 3: "Upload error"
**بررسی کنید:**
1. آیا فایل بزرگ‌تر از 50MB است? → Size limit را افزایش دهید
2. آیا نوع فایل مجاز است? → به تنظیمات bucket نگاه کنید
3. آیا bucket public است? → در Supabase پنل چک کنید

---

## ✅ همه تست‌ها موفق بودند؟

**عالی! 🎉**

سیستم Storage شما به درستی کار می‌کند!

حالا می‌توانید:
- ✅ فایل آپلود کنید
- ✅ فایل دانلود کنید
- ✅ فایل حذف کنید
- ✅ از لینک استفاده کنید
- ✅ از Fallback Base64 استفاده کنید

---

## 📊 گزارش تست:

| تست | وضعیت | یادداشت |
|-----|-------|---------|
| Auto-Initialization | ☐ ✅ ❌ | |
| FileModal Open | ☐ ✅ ❌ | |
| آپلود فایل کوچک | ☐ ✅ ❌ | |
| آپلود فایل بزرگ | ☐ ✅ ❌ | |
| آپلود با لینک | ☐ ✅ ❌ | |
| ساخت دستی Bucket | ☐ ✅ ❌ | |

**نتیجه کلی:** ☐ موفق | ☐ نیاز به بررسی بیشتر

---

## 🎯 نکته مهم:

اگر هر تستی fail شد، لطفاً:
1. Console Logs را کپی کنید
2. Screenshot از error بگیرید
3. به `/STORAGE_TROUBLESHOOTING.md` مراجعه کنید

**موفق باشید! 🚀**
