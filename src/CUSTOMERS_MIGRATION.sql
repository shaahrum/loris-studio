-- 🔄 Migration: اضافه کردن ستون‌های جدید به جدول customers
-- این فایل ستون‌های مورد نیاز برای CRM کامل رو اضافه می‌کنه

-- اضافه کردن ستون assigned_to (مسئول مشتری)
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS assigned_to TEXT;

-- اضافه کردن ستون value (ارزش معامله - به ریال)
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS value BIGINT DEFAULT 0;

-- اضافه کردن ستون status (وضعیت مشتری)
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'lead' CHECK (status IN ('lead', 'active', 'inactive'));

-- اضافه کردن ستون brief (بریف پروژه)
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS brief TEXT;

-- ✅ تکمیل! حالا جدول customers این ستون‌ها رو داره:
-- - assigned_to: نام مسئول مشتری
-- - value: ارزش معامله (ریال)
-- - status: وضعیت (lead/active/inactive)  
-- - brief: بریف و توضیحات پروژه

-- آپدیت کردن مقادیر پیش‌فرض برای رکوردهای موجود
UPDATE customers 
SET 
  assigned_to = 'نامشخص',
  status = 'lead',
  value = 0
WHERE assigned_to IS NULL OR status IS NULL;

-- نمایش ساختار جدید
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'customers'
ORDER BY ordinal_position;
