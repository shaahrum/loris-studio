# 🔐 راهنمای Session Management

## مشکل: تغییرات پروفایل در تب جدید ذخیره نمی‌شد

### ✅ راه حل پیاده‌سازی شده:

سیستم Session Management به صورت کامل پیاده‌سازی شده که تغییرات کاربر را در همه تب‌ها و حتی بعد از refresh حفظ می‌کند.

---

## 📦 ساختار Session

Session در localStorage با کلید `loris_session` ذخیره می‌شود:

```json
{
  "user": {
    "id": "1",
    "name": "شاهرام رضایی",
    "email": "shahram@loris.studio",
    "role": "مدیر فنی",
    "phone": "09121234567",
    "location": "تهران",
    "bio": "...",
    "avatar": "data:image/jpeg;base64,..."
  },
  "expiresAt": 1735824000000
}
```

### فیلدهای Session:
- **user**: اطلاعات کامل کاربر
- **expiresAt**: زمان انقضای session (7 روز)

---

## 🔄 نحوه کار سیستم

### 1️⃣ **لود اولیه (App.tsx)**

```typescript
useEffect(() => {
  const savedSession = localStorage.getItem('loris_session');
  if (savedSession) {
    try {
      const session = JSON.parse(savedSession);
      // بررسی اعتبار session
      if (session.user && session.expiresAt > Date.now()) {
        setCurrentUser(session.user);
        setIsAuthenticated(true);
      } else {
        // Session منقضی شده
        localStorage.removeItem('loris_session');
      }
    } catch (e) {
      console.error('Error parsing session:', e);
      localStorage.removeItem('loris_session');
    }
  }
  setLoading(false);
}, []);
```

### 2️⃣ **ذخیره خودکار در تغییرات**

```typescript
useEffect(() => {
  if (currentUser && isAuthenticated) {
    const session = {
      user: currentUser,
      expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 روز
    };
    localStorage.setItem('loris_session', JSON.stringify(session));
    console.log('💾 Session auto-saved:', currentUser);
  }
}, [currentUser, isAuthenticated]);
```

این useEffect **هر بار که currentUser تغییر کند** اجرا می‌شود.

### 3️⃣ **آپدیت دستی در handleUpdateUser**

```typescript
const handleUpdateUser = async (updates: Partial<User>) => {
  // ... database update
  
  const updatedUser = { ...currentUser, ...updates };
  setCurrentUser(updatedUser);
  
  // ذخیره دستی session
  const session = {
    user: updatedUser,
    expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
  };
  localStorage.setItem('loris_session', JSON.stringify(session));
};
```

---

## 🗂️ Dual Storage System

سیستم از دو کلید در localStorage استفاده می‌کند:

### 1. `loris_session` (اصلی)
- برای نگهداری session فعال کاربر
- شامل اطلاعات کامل + expire time
- در هر لود اولیه چک می‌شود

### 2. `loris_user_profile` (backup)
- فقط زمانی استفاده می‌شود که جدول `users` در Supabase وجود نداشته باشد
- برای fallback در هنگام خطای دیتابیس
- وقتی دیتابیس کار کند، حذف می‌شود

---

## 🔐 Login Flow

```typescript
handleLogin(email, password)
  ↓
  1. Try database login
     ↓
     ✅ Success → setCurrentUser(userFromDb)
     ❌ Error → Check localStorage backup
  ↓
  2. useEffect triggers
     ↓
     Save session to localStorage
```

---

## ✏️ Update Profile Flow

```typescript
User updates profile in ProfileSettings
  ↓
  onUpdate(formData) // from ProfileSettings
  ↓
  onUpdateUser(data) // in SettingsWithSupabase
  ↓
  handleUpdateUser(updates) // in App.tsx
  ↓
  1. Update in Supabase (if table exists)
  2. setCurrentUser(updatedUser)
  3. Save session manually
  4. useEffect also triggers (double save for safety)
```

---

## 🚪 Logout Flow

```typescript
handleLogout()
  ↓
  1. setIsAuthenticated(false)
  2. setCurrentUser(null)
  3. localStorage.removeItem('loris_session')
  4. localStorage.removeItem('loris_user_profile')
  5. Redirect to login
```

---

## 🧪 Testing

### تست 1: تغییر پروفایل
1. ✅ Login کنید
2. ✅ پروفایل را ویرایش کنید (اسم، عکس، ...)
3. ✅ صفحه را refresh کنید
4. ✅ تب جدید باز کنید
5. ✅ تغییرات باید حفظ شده باشند

### تست 2: Session Expiry
1. ✅ Login کنید
2. ✅ Session در localStorage را ببینید
3. ✅ `expiresAt` را به گذشته تغییر دهید
4. ✅ صفحه را refresh کنید
5. ✅ باید به صفحه لاگین برگردید

### تست 3: Multiple Tabs
1. ✅ در تب 1 login کنید
2. ✅ تب 2 باز کنید
3. ✅ در تب 2 پروفایل را تغییر دهید
4. ✅ تب 1 را refresh کنید
5. ✅ تغییرات باید در هر دو تب نمایش داده شود

---

## 🐛 Debugging

### Console Logs موجود:

```
💾 Session auto-saved: {user object}
🔄 handleUpdateUser called with: {updates}
👤 Current user: {user object}
📡 Attempting database update...
✅ Database update successful
⚠️ No data returned, using local update
```

### چک کردن Session در Console:

```javascript
// دیدن session فعلی
JSON.parse(localStorage.getItem('loris_session'))

// دیدن backup profile
JSON.parse(localStorage.getItem('loris_user_profile'))

// پاک کردن session
localStorage.removeItem('loris_session')

// چک کردن expire time
const session = JSON.parse(localStorage.getItem('loris_session'))
new Date(session.expiresAt).toLocaleString()
```

---

## ⚠️ نکات مهم

### 1. Double Save Strategy
برای اطمینان از ذخیره، از دو روش استفاده می‌کنیم:
- **دستی**: در handleUpdateUser
- **خودکار**: در useEffect

این تضمین می‌کند که در هر شرایطی session ذخیره شود.

### 2. Expire Time
Session بعد از **7 روز** منقضی می‌شود. می‌توانید این مقدار را تغییر دهید:

```typescript
expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
//                        ↑ تعداد روز
```

### 3. Security
- Session در localStorage ذخیره می‌شود (client-side)
- برای production، استفاده از httpOnly cookies امن‌تر است
- عکس پروفایل به صورت base64 ذخیره می‌شود (محدودیت 2MB)

### 4. Performance
- Session فقط زمانی update می‌شود که user تغییر کند
- localStorage sync است و blocking نیست
- برای app های بزرگ، استفاده از IndexedDB بهتر است

---

## 🔧 Troubleshooting

### مشکل: تغییرات ذخیره نمی‌شوند
**راه حل:**
1. Console را باز کنید
2. به دنبال log های `💾 Session auto-saved` بگردید
3. `localStorage.getItem('loris_session')` را چک کنید
4. مطمئن شوید که useEffect اجرا شده است

### مشکل: بعد از refresh لاگین می‌کند
**راه حل:**
1. Session expire شده است
2. localStorage پاک شده است
3. Browser در حالت Incognito است
4. CORS یا browser policy مشکل دارد

### مشکل: تغییرات در تب دیگر نمایش داده نمی‌شود
**راه حل:**
1. تب جدید را refresh کنید
2. localStorage در همه تب‌ها مشترک است
3. تغییرات بلافاصله sync نمی‌شوند، نیاز به refresh است

---

## 📊 آمار

- ✅ Session Expiry: **7 روز**
- ✅ Max Avatar Size: **2 MB**
- ✅ Storage: **localStorage**
- ✅ Sync: **Manual (refresh required)**
- ✅ Backup: **loris_user_profile**

---

## 🎉 نتیجه

سیستم Session Management به صورت کامل پیاده‌سازی شده و تضمین می‌کند که:

✅ تغییرات پروفایل در همه تب‌ها حفظ می‌شود  
✅ بعد از refresh تغییرات باقی می‌ماند  
✅ Session بعد از 7 روز expire می‌شود  
✅ Fallback به localStorage در صورت خطای دیتابیس  
✅ Double save برای اطمینان از ذخیره  

**تاریخ آخرین آپدیت:** 2024-11-27
