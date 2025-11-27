# 🔒 رفع خطای Row Level Security

## ❌ خطای الان:
```
new row violates row-level security policy for table 'customers'
```

## ✅ راه حل (2 دقیقه):

---

## راه اول: غیرفعال کردن RLS (برای Development - سریع‌تر)

### مرحله 1️⃣: برو به Supabase Dashboard
```
https://supabase.com/dashboard
```

### مرحله 2️⃣: پروژه‌ات → Table Editor
از منوی سمت چپ:
```
📊 Table Editor
```

### مرحله 3️⃣: انتخاب جدول customers
کلیک کن روی جدول `customers`

### مرحله 4️⃣: غیرفعال کردن RLS
- بالای صفحه یه دکمه هست: `RLS enabled` یا قفل سبز 🟢
- کلیک کن روش
- انتخاب کن: **Disable RLS**

### ✅ تمام! الان امتحان کن!

---

## راه دوم: اضافه کردن Policy (برای Production - امن‌تر)

### مرحله 1️⃣: برو به SQL Editor
```
🔍 SQL Editor (از منوی سمت چپ)
```

### مرحله 2️⃣: کپی و اجرای این کد:

```sql
-- اجازه دسترسی کامل به جدول customers (برای همه کاربران)
CREATE POLICY "Enable all access for customers" ON "public"."customers"
FOR ALL
USING (true)
WITH CHECK (true);

-- همین کار رو برای بقیه جداول هم انجام بده:
CREATE POLICY "Enable all access for projects" ON "public"."projects"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for tasks" ON "public"."tasks"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for team_members" ON "public"."team_members"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for meetings" ON "public"."meetings"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for contracts" ON "public"."contracts"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for payments" ON "public"."payments"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for ideas" ON "public"."ideas"
FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Enable all access for products" ON "public"."products"
FOR ALL
USING (true)
WITH CHECK (true);
```

### مرحله 3️⃣: کلیک کن Run

### ✅ تمام!

---

## 🎯 کدوم رو انتخاب کنم؟

### برای الان (Development):
✅ **راه اول** - سریع‌تر و ساده‌تر
- فقط غیرفعال کن RLS رو
- 10 ثانیه طول می‌کشه

### برای آینده (Production):
✅ **راه دوم** - امن‌تر
- Policy می‌سازی
- کنترل بیشتر داری

---

## 📸 راهنمای تصویری راه اول:

```
1. Dashboard → Table Editor

2. کلیک روی customers

3. بالای صفحه:
   ┌────────────────────────────┐
   │  🟢 RLS enabled   [⚙️]    │
   └────────────────────────────┘
   
4. کلیک روی دکمه → Disable RLS

5. تایید کن

6. ✅ آماده!
```

---

## 🆘 اگه باز کار نکرد:

بهم بگو:
- "غیرفعال کردم ولی باز خطا می‌ده"
- "پیدا نکردم RLS enabled رو"
- "SQL رو اجرا کردم ولی خطا داد"

کمکت می‌کنم! 💪

---

## ✅ بعد از رفع:

باید بتونی:
- ✅ مشتری جدید اضافه کنی
- ✅ مشتری ویرایش کنی  
- ✅ مشتری حذف کنی
- ✅ همه چی کار کنه!

---

**الان برو و یکی از دو راه رو انجام بده!** 🚀  
**سریع‌ترین: راه اول (غیرفعال کردن RLS)** ⚡
