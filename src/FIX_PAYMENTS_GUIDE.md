# 🔧 راهنمای رفع خطای Payments

## ❌ مشکل
```
Error: Could not find the 'receipt_url' column of 'payments' in the schema cache
Error: Could not find the 'invoice_number' column of 'payments' in the schema cache
```

این خطاها به این معنیه که جدول `payments` در Supabase فیلدهای زیر رو نداره:
- `project_id` (ارتباط با پروژه‌ها)
- `invoice_number` (شماره فاکتور)
- `receipt_url` (آدرس فیش پرداخت)
- `payment_method` (روش پرداخت)
- `description` (توضیحات)
- `payment_date` (تاریخ پرداخت)

---

## ✅ راه حل (پیشنهادی)

### مرحله ۱: اضافه کردن ستون‌های جدید به Supabase

1. به پنل Supabase خودت برو: https://supabase.com/dashboard
2. پروژه‌ات رو باز کن
3. از منوی سمت چپ، روی **SQL Editor** کلیک کن
4. محتویات فایل `/ADD_PAYMENT_FIELDS.sql` رو کپی کن
5. توی SQL Editor پیست کن
6. روی **Run** کلیک کن

### مرحله ۲: تست کردن

بعد از اجرای SQL، صفحه رو رفرش کن و دوباره پرداخت جدید ثبت کن. الان باید کار کنه! ✨

---

## 🛡️ راه حل فعلی (Dual Storage)

کد الان به صورت هوشمند کار می‌کنه و از **Dual Storage** استفاده می‌کنه:

### در Supabase ذخیره می‌شه:
- ✅ `amount` (مبلغ)
- ✅ `due_date` (سررسید)
- ✅ `status` (وضعیت)
- ✅ `contract_id` (قرارداد - اگه وجود داشته باشه)

### در localStorage ذخیره می‌شه:
- 💾 `project_id` (پروژه)
- 💾 `invoice_number` (شماره فاکتور)
- 💾 `receipt_url` (فیش پرداخت)
- 💾 `payment_method` (روش پرداخت)
- 💾 `description` (توضیحات)
- 💾 `payment_date` (تاریخ پرداخت)

**⚠️ توصیه می‌کنم حتماً SQL رو اجرا کنی** تا همه داده‌ها در Supabase ذخیره بشن و بین دستگاه‌های مختلف هم‌گام بمونن.

---

## 📋 ستون‌های جدید اضافه شده

بعد از اجرای SQL، جدول `payments` این ستون‌ها رو داره:

| ستون | نوع | توضیحات |
|------|-----|---------|
| `project_id` | UUID | ارجاع به جدول projects |
| `customer_id` | UUID | ارجاع به جدول customers |
| `invoice_number` | TEXT | شماره فاکتور |
| `receipt_url` | TEXT | آدرس فیش پرداخت (base64) |
| `payment_method` | TEXT | روش پرداخت |
| `description` | TEXT | توضیحات |
| `payment_date` | DATE | تاریخ پرداخت واقعی |
| `updated_at` | TIMESTAMPTZ | زمان آخرین به‌روزرسانی |

---

## 🔍 بررسی موفقیت‌آمیز بودن

برای اینکه مطمئن بشی ستون‌ها اضافه شدن:

1. توی Supabase، از منوی سمت چپ روی **Table Editor** کلیک کن
2. جدول `payments` رو باز کن  
3. باید ستون‌های `project_id`، `invoice_number` و `payment_date` رو ببینی

---

## 💡 نکات مهم

- ✅ کد PaymentModal به صورت خودکار با هر دو حالت (با/بدون این فیلدها) کار می‌کنه
- ✅ اگه خطا رخ بده، فیلدهای اضافی رو حذف می‌کنه و دوباره تلاش می‌کنه
- ✅ عکس فیش پرداخت با base64 ذخیره میشه و مشکلی نداره

---

**موفق باشی! 🚀**
