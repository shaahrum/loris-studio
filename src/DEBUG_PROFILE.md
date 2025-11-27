# 🔍 راهنمای Debug پروفایل

## مشکل: پروفایل ذخیره نمیشه بعد از Logout

---

## 🧪 مراحل تست:

### **مرحله 1: پاک کردن همه چیز**
```javascript
// در Console مرورگر (F12):
localStorage.clear();
```

### **مرحله 2: Login**
```
ایمیل: admin@loris.studio
رمز: هر چیزی (مهم نیست)
```

### **مرحله 3: چک کردن localStorage**
```javascript
// در Console:
console.log('Session:', localStorage.getItem('loris_session'));
console.log('Profile:', localStorage.getItem('loris_user_profile'));
```

**انتظار:**
- ✅ `loris_session` باید یه JSON باشه با user
- ⚠️ `loris_user_profile` باید `null` باشه (هنوز چیزی ذخیره نکردیم)

---

### **مرحله 4: رفتن به تنظیمات**
```
Sidebar → تنظیمات
Tab → پروفایل (آخرین تب)
```

### **مرحله 5: ویرایش پروفایل**
```
نام: علی احمدی
تلفن: 09121234567
موقعیت: تهران
درباره من: توسعه‌دهنده فرانت‌اند
```

### **مرحله 6: ذخیره**
```
کلیک روی "ذخیره تغییرات"
```

**در Console باید این‌ها رو ببینی:**

```
📝 ProfileSettings: handleSubmit called
📋 Form data: {name: "علی احمدی", email: "...", ...}
⬆️ Calling onUpdate with: {...}
⚙️ SettingsWithSupabase: onUpdate called with: {...}
⬆️ Calling parent onUpdateUser...
🔄 handleUpdateUser called with: {...}
👤 Current user: {...}
📡 Attempting database update...
📊 Database response: {data: ..., error: ...}
```

**دو حالت ممکن:**

#### **حالت A: جدول users وجود داره** ✅
```
✅ Database update successful, data: {...}
🗑️ Removed localStorage backup
```

#### **حالت B: جدول users وجود نداره** ⚠️
```
❌ Database update error: {...}
💾 Saved to localStorage backup: {...}
```

---

### **مرحله 7: چک کردن localStorage دوباره**
```javascript
// در Console:
const session = JSON.parse(localStorage.getItem('loris_session'));
console.log('User in session:', session.user);

const profile = localStorage.getItem('loris_user_profile');
console.log('Profile backup:', profile ? JSON.parse(profile) : null);
```

**انتظار:**

#### **با جدول Supabase:**
- ✅ `loris_session.user` → تغییرات جدید
- ✅ `loris_user_profile` → `null`

#### **بدون جدول Supabase:**
- ✅ `loris_session.user` → تغییرات جدید
- ✅ `loris_user_profile` → کپی از user با تغییرات

---

### **مرحله 8: Logout**
```
TopBar → کلیک روی عکس پروفایل → خروج
```

**در Console باید:**
```javascript
console.log(localStorage.getItem('loris_session')); // null
console.log(localStorage.getItem('loris_user_profile')); // باید باقی بمونه!
```

---

### **مرحله 9: Login دوباره**
```
همون ایمیل قبلی
```

**در Console باید ببینی:**

#### **حالت A: با جدول Supabase**
```
✅ Login successful, data from database
🗑️ Removed localStorage backup
```

#### **حالت B: بدون جدول**
```
⚠️ Database login failed, checking localStorage backup...
✅ Using profile from localStorage
```

---

### **مرحله 10: چک کردن TopBar**
```
باید اسم "علی احمدی" رو ببینی (نه "شاهرام رضایی")
```

---

## 🚨 اگه مشکل داری:

### **Problem 1: تغییرات ذخیره نمیشن**

**چک کن:**
```javascript
// Console:
const session = JSON.parse(localStorage.getItem('loris_session'));
console.log(session.user);
```

**اگه user قدیمیه:**
- ⚠️ یعنی handleUpdateUser صدا نمیشه
- 🔍 چک کن آیا این لاگ‌ها رو میبینی:
  - `📝 ProfileSettings: handleSubmit called`
  - `⚙️ SettingsWithSupabase: onUpdate called`
  - `🔄 handleUpdateUser called`

**اگه هیچ لاگی نمیبینی:**
- ⚠️ یعنی form submit نمیشه
- 🔧 F12 → Console → ببین خطایی هست؟

---

### **Problem 2: بعد از Logout پاک میشه**

**چک کن:**
```javascript
// بعد از Logout:
console.log(localStorage.getItem('loris_user_profile'));
```

**اگه `null` شد:**
- ⚠️ یعنی handleLogout داره پاکش میکنه
- 🔍 برو `/App.tsx` خط 177
- ✅ باید فقط `loris_session` رو پاک کنه، نه `loris_user_profile`

---

### **Problem 3: بعد از Login قدیمیه**

**چک کن:**
```javascript
// Console بعد از Login:
```

**باید ببینی:**
```
⚠️ Database login failed, checking localStorage backup...
✅ Using profile from localStorage
```

**اگه نمیبینی:**
- 🔍 یعنی localStorage backup رو نمیخونه
- ✅ چک کن `/App.tsx` خط 82-105

---

## ✅ راه حل‌های ممکن:

### **1. جدول users رو بساز**
```sql
-- در Supabase SQL Editor:
-- USERS_TABLE.sql رو اجرا کن
```

### **2. Policy رو Fix کن**
```sql
-- QUICK_FIX.sql رو اجرا کن
```

### **3. localStorage رو چک کن**
```javascript
// اگه مشکل داره، manual تست کن:
localStorage.setItem('test', 'hello');
console.log(localStorage.getItem('test')); // باید "hello" برگردونه
```

---

## 📞 بهم بگو:

1. **کدوم لاگ‌ها رو میبینی؟** (همه رو کپی کن)
2. **localStorage چی داره؟** (screenshot بگیر)
3. **خطای Console چیه؟** (کپی کن)

---

## 🎯 تست نهایی:

اگه همه چی کار کرد، این سناریو باید موفق باشه:

```
1. Login
2. تنظیمات → پروفایل
3. تغییر نام به "تست"
4. ذخیره → Toast موفقیت ✅
5. Logout
6. Login
7. TopBar → باید "تست" رو نشون بده ✅
```

---

**الان همه Console.log ها اضافه شدن. تست کن و نتیجه رو بهم بگو!** 🚀
