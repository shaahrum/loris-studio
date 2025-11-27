# 🚀 راهنمای سریع اتصال Supabase

## ✅ شما الان به Supabase متصل شدید!

حالا فقط کافیه این مراحل رو دنبال کنی:

---

## 📝 مرحله 1: ایجاد جداول (5 دقیقه)

### گام 1: برو به SQL Editor
1. در پنل Supabase، از منوی چپ روی **🔧 SQL Editor** کلیک کن
2. روی **+ New query** کلیک کن

### گام 2: اجرای اسکریپت‌ها

**یکی از این دو روش رو انتخاب کن:**

#### روش A: همه با هم (ساده‌تر)
کل کد زیر رو کپی و Run کن:

1. باز کن: `/supabase_schema.sql`
2. کپی کن و در SQL Editor پیست کن
3. روی **▶️ Run** کلیک کن

4. باز کن: `/create_projects_table.sql`  
5. کپی و Run کن

6. باز کن: `/create_team_members_table.sql`
7. کپی و Run کن

8. باز کن: `/create_tasks_table.sql`
9. کپی و Run کن

10. باز کن: `/meetings_table.sql`
11. کپی و Run کن

12. باز کن: `/contracts_table.sql`
13. کپی و Run کن

14. باز کن: `/payments_table.sql`
15. کپی و Run کن

16. باز کن: `/create_ideas_table.sql`
17. کپی و Run کن

18. باز کن: `/create_products_table.sql`
19. کپی و Run کن

20. باز کن: `/supabase_triggers.sql`
21. کپی و Run کن

#### روش B: یک کوئری (سریع‌تر)
محتویات همه فایل‌های بالا رو پشت سر هم در یک query بنویس و Run کن.

---

## 📊 مرحله 2: افزودن داده تستی (2 دقیقه)

1. یک query جدید باز کن
2. فایل `/insert_sample_data.sql` رو باز کن
3. کل محتوا رو کپی کن
4. در SQL Editor پیست کن
5. روی **▶️ Run** کلیک کن

✅ الان باید داده‌های تستی رو ببینی!

---

## 🔐 مرحله 3: فعال‌سازی امنیت RLS (5 دقیقه)

1. یک query جدید باز کن
2. کد زیر رو کپی و Run کن:

```sql
-- فعال‌سازی RLS
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی عمومی (می‌تونی بعداً محدودتر کنی)
CREATE POLICY "Enable all for authenticated users" ON customers FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON team_members FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON tasks FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON meetings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON contracts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON payments FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON ideas FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for authenticated users" ON products FOR ALL TO authenticated USING (true) WITH CHECK (true);
```

---

## 🎨 مرحله 4: استفاده در React (آماده!)

### فایل `/lib/supabase.ts` از قبل ساخته شده!

الان می‌تونی توی کامپوننت‌هات ازش استفاده کنی:

```typescript
import { db } from '../lib/supabase';

// مثال: بارگذاری مشتریان
const { data, error } = await db.customers.getAll();
```

### کامپوننت نمونه آماده است!

فایل `/components/CRMListWithSupabase.tsx` یک نمونه کامل از کار با Supabase هست.

---

## 🔍 بررسی موفقیت

### چک کن که همه چیز درست کار می‌کنه:

1. **جداول ساخته شدند؟**
   - برو به **📊 Table Editor**
   - باید 9 جدول ببینی

2. **داده تستی اضافه شد؟**
   - روی جدول `customers` کلیک کن
   - باید 5 مشتری ببینی

3. **RLS فعال شد؟**
   - Settings → Policies
   - باید Policy ها رو ببینی

---

## 💡 استفاده سریع

### خواندن داده:
```typescript
const { data, error } = await db.customers.getAll();
```

### ایجاد داده:
```typescript
const { data, error } = await db.customers.create({
  name: 'نام جدید',
  email: 'email@example.com',
  status: 'lead',
  stage: 'qualification'
});
```

### آپدیت داده:
```typescript
const { data, error } = await db.customers.update('customer-id', {
  stage: 'negotiation'
});
```

### حذف داده:
```typescript
const { error } = await db.customers.delete('customer-id');
```

---

## 🆘 مشکل داری؟

### خطای "relation does not exist"
➡️ جداول رو نساختی. مرحله 1 رو دوباره انجام بده.

### خطای "row-level security policy violation"
➡️ RLS رو فعال نکردی. مرحله 3 رو انجام بده.

### داده‌ها نمایش داده نمیشن
➡️ داده تستی نداری. مرحله 2 رو انجام بده.

---

## 🎉 تمام!

حالا یه دیتابیس واقعی داری که:
- ✅ 9 جدول کامل
- ✅ داده‌های تستی
- ✅ امنیت RLS
- ✅ Helper functions آماده

**بزن بریم! 🚀**
