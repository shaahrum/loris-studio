# 🚀 راهنمای راه‌اندازی Loris Studio OS

## مشکل: صفحه خالی یا "بیرون میاد"

این یعنی دیتابیس Supabase هنوز ساخته نشده! باید SQL رو اجرا کنی.

---

## ✅ راه‌حل: 3 قدم ساده

### قدم 1️⃣: برو به Supabase Dashboard
لینک مستقیم پروژه‌ات:
```
https://supabase.com/dashboard/project/eewyzibbjncfuvzkgfay
```

### قدم 2️⃣: برو به SQL Editor
از منوی سمت چپ:
- کلیک روی **SQL Editor**
- یا لینک مستقیم: https://supabase.com/dashboard/project/eewyzibbjncfuvzkgfay/sql/new

### قدم 3️⃣: اجرای SQL
1. **باز کردن فایل:** فایل `COMPLETE_DATABASE_SETUP.sql` رو باز کن
2. **کپی کردن:** همه محتوای فایل رو کپی کن (Ctrl+A, Ctrl+C)
3. **Paste در Supabase:** توی SQL Editor پیست کن
4. **اجرا:** دکمه **RUN** یا کلید میانبر `Ctrl+Enter` رو بزن
5. **صبر کن:** تا پیغام موفقیت نشون بده (معمولاً 5-10 ثانیه طول میکشه)

---

## ✨ بعد از اجرا

1. **Refresh کن:** صفحه وب رو Refresh کن (F5)
2. **لاگین کن:** با هر ایمیل و پسورد دلخواه
3. **تمام!** 🎉 حالا باید داشبورد رو ��بینی

---

## 🔍 چک کردن موفقیت‌آمیز بودن

بعد از اجرا، میتونی از SQL Editor این کوئری رو اجرا کنی تا ببینی جداول ساخته شدن:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

باید 10 جدول ببینی:
- ✅ customers
- ✅ projects
- ✅ tasks
- ✅ team_members
- ✅ meetings
- ✅ contracts
- ✅ payments
- ✅ ideas
- ✅ products
- ✅ settings

---

## ❌ اگه ارور گرفتی

اگه ارور گرفتی، اول جداول قدیمی رو پاک کن:

```sql
-- پاک کردن جداول قدیمی (اگه وجود داره)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS contracts CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS ideas CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
```

بعد دوباره فایل `COMPLETE_DATABASE_SETUP.sql` رو اجرا کن!

---

## 🆘 کمک بیشتر

اگه هنوز مشکل داری:
1. Screenshot از ارور بگیر
2. پیام ارور رو کپی کن
3. بفرست تا کمکت کنم!

---

## 📊 داده‌های ن��ونه

SQL فایل شامل این داده‌های نمونه هست:
- 3 مشتری نمونه
- 3 پروژه نمونه
- 4 عضو تیم نمونه
- 3 جلسه نمونه
- 2 قرارداد نمونه
- 3 پرداخت نمونه
- 3 ایده نمونه
- 3 محصول نمونه
- تنظیمات اولیه سازمان

---

**موفق باشی! 🚀**
