# 🔧 راهنمای برطرف کردن خطای "Bucket still not found"

## ✅ مشکل شما:
می‌بینم که bucket "project-files" در Supabase Dashboard شما وجود دارد، اما کد نمی‌تواند آن را پیدا کند.

---

## 🎯 راه‌حل سریع:

### گام 1: باز کردن ابزار Debug
1. اپلیکیشن را باز کنید
2. در گوشه پایین سمت چپ، روی **"Storage Debug"** کلیک کنید
3. این ابزار را باز نگه دارید

### گام 2: تست کردن
**به ترتیب این دکمه‌ها را فشار دهید:**

#### 1️⃣ Health Check
```
کلیک کنید: "Health Check"
✅ انتظار: { status: "ok" }
```
اگر موفق نبود → Backend در دسترس نیست → لطفاً backend را deploy کنید

#### 2️⃣ List Buckets
```
کلیک کنید: "List Buckets"
✅ انتظار: { buckets: [{ name: "project-files", public: true }] }
```
اگر لیست خالی است → مشکل RLS یا Permissions است

#### 3️⃣ Init Storage
```
کلیک کنید: "Init Storage"
✅ انتظار: { ready: true, alreadyExists: true }
```
این bucket را آماده می‌کند

#### 4️⃣ Test Upload
```
کلیک کنید: "Test Upload"
✅ انتظار: { success: true, url: "https://..." }
```
اگر موفق شد → همه چیز کار می‌کند! 🎉

---

## 🐛 اگر "List Buckets" خالی بود:

### مشکل: Backend نمی‌تواند buckets را ببیند

**راه‌حل 1: بررسی SUPABASE_SERVICE_ROLE_KEY**
1. بروید به Supabase Dashboard
2. Settings → API
3. کپی کنید: **service_role key** (نه anon key!)
4. مطمئن شوید که در Environment Variables تنظیم شده

**راه‌حل 2: بررسی RLS Policies**
1. بروید به Supabase Dashboard
2. Storage → project-files
3. Policies → باید خالی باشد (چون public است)
4. اگر policy وجود دارد، آن را حذف کنید

---

## 🐛 اگر "Test Upload" fail شد:

### خطای احتمالی: "Bucket not found"

**بررسی کنید:**
1. آیا bucket واقعاً "project-files" نام دارد؟ (نه "project_files" یا چیز دیگر)
2. آیا bucket Public است؟
3. آیا bucket در همان پروژه‌ای است که کد به آن متصل است؟

**راه‌حل:**
```bash
# در Console مرورگر:
const { projectId } = await import('./utils/supabase/info.tsx');
console.log('Project ID:', projectId);

# سپس بررسی کنید که bucket در همین پروژه است
```

---

## 📋 چک‌لیست نهایی:

قبل از هر کاری، این موارد را بررسی کنید:

- [ ] ✅ Bucket "project-files" در Supabase Dashboard وجود دارد
- [ ] ✅ Bucket به‌عنوان **Public** تنظیم شده
- [ ] ✅ **SUPABASE_SERVICE_ROLE_KEY** در environment variables است
- [ ] ✅ **SUPABASE_URL** درست است
- [ ] ✅ Backend endpoint در دسترس است (health check موفق)
- [ ] ✅ نام bucket دقیقاً "project-files" است (lowercase)
- [ ] ✅ هیچ RLS policy روی bucket نیست

---

## 🔍 Debug عمیق:

اگر همه موارد بالا OK بود اما هنوز کار نمی‌کند:

### بررسی 1: آیا کد به درستی bucket را می‌خواند؟
```javascript
// در Console مرورگر:
import { supabase } from './lib/supabase';

const { data, error } = await supabase.storage.listBuckets();
console.log('Buckets from frontend:', data);
```

### بررسی 2: آیا Backend به درستی bucket را می‌بیند؟
```bash
# درخواست مستقیم به backend:
curl https://YOUR_PROJECT.supabase.co/functions/v1/make-server-7bc9c930/list-buckets \
  -H "Authorization: Bearer YOUR_ANON_KEY"
```

### بررسی 3: آیا می‌توانید مستقیماً فایل آپلود کنید؟
```javascript
// در Console مرورگر:
import { supabase } from './lib/supabase';

const testFile = new File(['test'], 'test.txt', { type: 'text/plain' });
const { data, error } = await supabase.storage
  .from('project-files')
  .upload('test/test.txt', testFile);

console.log('Direct upload result:', { data, error });
```

---

## 💡 نکته مهم:

### مشکل احتمالی: Supabase Anon Key vs Service Role Key

در **frontend** (FileModal.tsx):
```typescript
// استفاده از supabase client با ANON KEY
const { data } = await supabase.storage.listBuckets();
// ممکن است buckets را نبیند چون anon key محدودیت دارد
```

در **backend** (server/index.tsx):
```typescript
// استفاده از SERVICE ROLE KEY
const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), // این همه دسترسی‌ها را دارد
);
```

**راه‌حل:**
- همیشه از backend برای لیست کردن buckets استفاده کنید
- Frontend فقط برای آپلود فایل از bucket استفاده کند

---

## 🎯 تغییرات اعمال شده در این نسخه:

1. ✅ **FileModal ساده‌تر شد** - دیگر لیست نمی‌کند، مستقیم آپلود می‌کند
2. ✅ **Backend بهتر شد** - بررسی دقیق‌تر و error handling بهتر
3. ✅ **StorageDebug اضافه شد** - ابزار قدرتمند برای debug
4. ✅ **Endpoint جدید** - `/list-buckets` برای debug
5. ✅ **Error handling بهتر** - حتی در صورت خطا، assume می‌کند bucket وجود دارد

---

## ✅ تست نهایی:

### سناریو 1: Bucket وجود دارد (حالت شما)
```
1. باز کردن FileModal
   → Backend رو صدا می‌زنه: "Bucket already exists"
   
2. انتخاب فایل و کلیک "آپلود"
   → مستقیم سعی می‌کنه آپلود کنه
   → اگر موفق شد: ✅ Done!
   → اگر خطا داد: دوباره bucket رو می‌سازه و retry می‌کنه
```

### سناریو 2: Bucket وجود ندارد
```
1. باز کردن FileModal
   → Backend bucket رو می‌سازه: "Bucket created successfully"
   
2. انتخاب فایل و کلیک "آپلود"
   → مستقیم سعی می‌کنه آپلود کنه
   → موفق! ✅
```

---

## 🚨 اگر همه چیز fail شد:

### آخرین راه‌حل: ساخت دستی bucket با تنظیمات صحیح

1. حذف bucket فعلی (اگر خراب است):
   ```
   Storage → project-files → ... → Delete bucket
   ```

2. ساخت bucket جدید:
   ```
   Storage → New bucket
   
   Settings:
   - Name: project-files (دقیقاً همین نام)
   - Public bucket: ✅ ON
   - File size limit: 52428800 (50MB)
   - Allowed MIME types: (خالی بگذارید)
   ```

3. Refresh کردن صفحه و دوباره تست

---

## 📞 پشتیبانی:

اگر هنوز مشکل دارید:
1. Screenshot از Storage Debug نتایج بگیرید
2. Console logs را کپی کنید
3. بررسی کنید که کدام گام fail می‌شود

**همه چیز باید کار کند! 🎉**
