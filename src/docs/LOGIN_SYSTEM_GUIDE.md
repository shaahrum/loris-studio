# 🔐 راهنمای سیستم لاگین

## تغییرات اعمال شده

سیستم لاگین به صورت کامل بازنویسی شد تا فقط با credentials معتبر امکان ورود وجود داشته باشد.

---

## 👥 کاربرهای پیش‌فرض

### 1. مدیرعامل
```
ایمیل: admin@loris.studio
رمز عبور: admin123
نام: شاهرام رضایی
نقش: مدیرعامل
```

### 2. مدیر پروژه
```
ایمیل: manager@loris.studio
رمز عبور: manager123
نام: سارا احمدی
نقش: مدیر پروژه
```

### 3. توسعه‌دهنده ارشد
```
ایمیل: dev@loris.studio
رمز عبور: dev123
نام: علی محمدی
نقش: توسعه‌دهنده ارشد
```

### 4. طراح UI/UX
```
ایمیل: designer@loris.studio
رمز عبور: design123
نام: نگار حسینی
نقش: طراح UI/UX
```

### 5. کاربر تست
```
ایمیل: test@loris.studio
رمز عبور: test123
نام: کاربر تست
نقش: کاربر
```

---

## 🔄 نحوه کار سیستم لاگین

### Flow Diagram

```
کاربر وارد ایمیل و پسورد می‌کند
         ↓
handleLogin() در App.tsx فراخوانی می‌شود
         ↓
    ┌─────────────���──────────────┐
    │  1️⃣ تلاش برای Supabase    │
    └────────────────────────────┘
         ↓
    ✅ موفق؟ → لاگین موفق
    ❌ ناموفق؟ → ادامه
         ↓
    ┌────────────────────────────┐
    │  2️⃣ چک کاربرهای پیش‌فرض  │
    └────────────────────────────┘
         ↓
    ✅ پیدا شد؟ → لاگین موفق
    ❌ پیدا نشد؟ → ادامه
         ↓
    ┌────────────────────────────┐
    │  3️⃣ چک localStorage backup│
    └────────────────────────────┘
         ↓
    ✅ پیدا شد؟ → لاگین موفق
    ❌ پیدا نشد؟ → ادامه
         ↓
    ❌ خطا: "ایمیل یا رمز عبور اشتباه است"
```

---

## 📁 فایل‌های دخیل

### 1. `/lib/defaultUsers.ts`
**جدید ✨**

این فایل شامل:
- لیست کاربرهای پیش‌فرض
- تابع `findUserByCredentials(email, password)` - پیدا کردن کاربر با credentials
- تابع `findUserByEmail(email)` - پیدا کردن کاربر با ایمیل
- تابع `userExists(email)` - چک کردن وجود کاربر

### 2. `/components/Login.tsx`
**آپدیت شده 🔄**

تغییرات:
- ✅ اضافه شدن error handling
- ✅ نمایش پیام خطا با icon
- ✅ دکمه show/hide password
- ✅ نمایش حساب‌های آزمایشی
- ✅ loading state برای دکمه
- ✅ disabled state برای جلوگیری از چند بار submit

### 3. `/App.tsx`
**آپدیت شده 🔄**

تغییرات:
- ✅ تغییر signature به `Promise<{ success: boolean; error?: string }>`
- ✅ validation واقعی credentials
- ✅ return کردن error message
- ✅ 3-tier authentication (Supabase → Default Users → localStorage)

---

## 🧪 تست سیستم

### ✅ تست 1: لاگین موفق
```
1. ایمیل: admin@loris.studio
2. پسورد: admin123
3. کلیک روی "ورود به سیستم"
4. انتظار: لاگین موفق و ورود به داشبورد
```

### ❌ تست 2: لاگین ناموفق - ایمیل اشتباه
```
1. ایمیل: wrong@loris.studio
2. پسورد: admin123
3. کلیک روی "ورود به سیستم"
4. انتظار: پیام خطا "ایمیل یا رمز عبور اشتباه است"
```

### ❌ تست 3: لاگین ناموفق - پسورد اشتباه
```
1. ایمیل: admin@loris.studio
2. پسورد: wrongpassword
3. کلیک روی "ورود به سیستم"
4. انتظار: پیام خطا "ایمیل یا رمز عبور اشتباه است"
```

### ✅ تست 4: لاگین با کاربر دیگر
```
1. ایمیل: dev@loris.studio
2. پسورد: dev123
3. کلیک روی "ورود به سیستم"
4. انتظار: لاگین موفق با نام "علی محمدی"
```

### 🔄 تست 5: Session Persistence
```
1. لاگین کنید (admin@loris.studio / admin123)
2. صفحه را refresh کنید
3. انتظار: همچنان لاگین هستید
4. Logout کنید
5. refresh کنید
6. انتظار: به صفحه لاگین برگشتید
```

---

## 🎨 ویژگی‌های UI جدید

### 1. Error Display
```tsx
{error && (
  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
    <AlertCircle className="w-5 h-5 flex-shrink-0" />
    <p className="text-sm">{error}</p>
  </div>
)}
```

### 2. Show/Hide Password
```tsx
<button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  className="absolute left-3 top-1/2 -translate-y-1/2"
>
  {showPassword ? <EyeOff /> : <Eye />}
</button>
```

### 3. Loading State
```tsx
<button 
  type="submit" 
  disabled={loading}
  className="btn-primary w-full disabled:opacity-50"
>
  {loading ? 'در حال ورود...' : 'ورود به سیستم'}
</button>
```

### 4. Demo Accounts Display
کارت‌های کوچک با اطلاعات حساب‌های تست که کاربر بتونه راحت کپی کنه.

---

## 🔒 امنیت

### ⚠️ نکات مهم برای Production:

#### 1. پسوردها Plain Text نیستند
- این فقط برای محیط توسعه/دمو است
- در production باید از hash استفاده شود
- استفاده از bcrypt یا Argon2 توصیه می‌شود

#### 2. Session Management
- Session در localStorage ذخیره می‌شود
- Expire time: 7 روز
- برای production از httpOnly cookies استفاده شود

#### 3. Rate Limiting
- فعلاً rate limiting وجود ندارد
- برای production باید اضافه شود
- جلوگیری از brute force attacks

#### 4. HTTPS
- در production حتماً از HTTPS استفاده شود
- Credentials را هرگز روی HTTP ارسال نکنید

---

## 🛠️ Troubleshooting

### مشکل: نمی‌تونم لاگین کنم
**راه حل:**
1. ایمیل و پسورد رو دقیق وارد کنید (case sensitive)
2. از لیست کاربرهای پیش‌فرض استفاده کنید
3. Console را چک کنید برای error logs
4. localStorage را پاک کنید و دوباره تلاش کنید

### مشکل: پیام خطا نمایش داده نمی‌شود
**راه حل:**
1. مطمئن شوید که handleLogin یک Promise برمی‌گرداند
2. چک کنید که `{ success: boolean; error?: string }` return می‌شود
3. Error state در Login component رو بررسی کنید

### مشکل: بعد از لاگین، صفحه سفید می‌شود
**راه حل:**
1. Console errors را بررسی کنید
2. مطمئن شوید که currentUser به درستی set شده
3. isAuthenticated باید true باشد
4. Component tree را بررسی کنید

---

## 📊 Console Logs

هنگام لاگین، این log‌ها نمایش داده می‌شوند:

### لاگین موفق (Supabase):
```
🔐 Attempting Supabase login...
✅ Supabase login successful
💾 Session auto-saved: {user object}
```

### لاگین موفق (Default User):
```
🔐 Attempting Supabase login...
⚠️ Supabase login failed, checking default users...
✅ Default user login successful: شاهرام رضایی
💾 Session auto-saved: {user object}
```

### لاگین ناموفق:
```
🔐 Attempting Supabase login...
⚠️ Supabase login failed, checking default users...
⚠️ Default user not found, checking localStorage...
❌ Login failed: Invalid credentials
```

---

## 🚀 افزودن کاربر جدید

برای اضافه کردن کاربر جدید به لیست پیش‌فرض:

### 1. ویرایش `/lib/defaultUsers.ts`

```typescript
export const DEFAULT_USERS: DefaultUser[] = [
  // ... کاربرهای موجود
  {
    id: '6',
    email: 'newuser@loris.studio',
    password: 'newpass123',
    name: 'نام کاربر جدید',
    role: 'نقش کاربر',
    location: 'محل سکونت',
    phone: '09123456789',
    bio: 'توضیحات',
    avatar: '',
  },
];
```

### 2. فایل را ذخیره کنید

اتوماتیک rebuild می‌شود و کاربر جدید اضافه می‌شود.

---

## 🎉 خلاصه تغییرات

### قبل ❌
- هر ایمیل و پسوردی کار می‌کرد
- validation وجود نداشت
- error handling نبود
- تجربه کاربری ضعیف

### بعد ✅
- فقط credentials معتبر کار می‌کنند
- validation کامل 3-tier
- error messages واضح
- show/hide password
- loading states
- لیست حساب‌های تست
- UI زیبا و حرفه‌ای

---

## 📝 چک لیست نهایی

- ✅ کاربرهای پیش‌فرض تعریف شدند
- ✅ Validation اضافه شد
- ✅ Error handling پیاده‌سازی شد
- ✅ UI بهبود یافت
- ✅ Session management حفظ شد
- ✅ 3-tier authentication
- ✅ Console logging برای debug
- ✅ مستندات کامل

---

**تاریخ آخرین آپدیت:** 2024-11-27  
**نسخه:** 2.0.0
