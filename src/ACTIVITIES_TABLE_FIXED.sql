-- 🗓️ جدول Activities (تاریخچه فعالیت مشتریان) - نسخه UUID

-- 1️⃣ حذف جدول قدیمی (اگه وجود داره)
DROP TABLE IF EXISTS activities CASCADE;

-- 2️⃣ ساخت جدول با UUID
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('call', 'meeting', 'email', 'note')),
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3️⃣ ایجاد Index برای سرعت بیشتر
CREATE INDEX idx_activities_customer_id ON activities(customer_id);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);

-- 4️⃣ فعال‌سازی RLS (Row Level Security)
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- 5️⃣ حذف Policy قدیمی (اگه وجود داره)
DROP POLICY IF EXISTS "Allow all access to activities" ON activities;

-- 6️⃣ ایجاد Policy برای دسترسی کامل
CREATE POLICY "Allow all access to activities"
ON activities
FOR ALL
USING (true)
WITH CHECK (true);

-- 7️⃣ اضافه کردن داده‌های نمونه (اختیاری)
INSERT INTO activities (customer_id, date, time, type, title, description, created_at) VALUES
  ('1', '1403/09/10', '14:30', 'meeting', 'جلسه فالوآپ', 'بررسی پیشرفت پروژه با مشتری', NOW() - INTERVAL '2 days'),
  ('1', '1403/08/25', '10:00', 'email', 'ارسال پیشنهاد', 'پیشنهاد قیمت و زمان‌بندی ارسال شد', NOW() - INTERVAL '15 days'),
  ('1', '1403/08/20', '15:00', 'meeting', 'جلسه اولیه', 'دریافت بریف و نیازمندی‌های پروژه', NOW() - INTERVAL '20 days'),
  ('1', '1403/08/15', '09:30', 'call', 'تماس اول', 'اولین تماس با مشتری', NOW() - INTERVAL '25 days'),
  ('2', '1403/09/08', '11:00', 'call', 'تماس فالوآپ', 'پیگیری پرداخت و شروع پروژه', NOW() - INTERVAL '4 days'),
  ('2', '1403/09/01', '16:00', 'meeting', 'جلسه کیک‌آف', 'شروع رسمی پروژه و معرفی تیم', NOW() - INTERVAL '11 days'),
  ('3', '1403/09/05', '10:30', 'email', 'ارسال دموی اولیه', 'نسخه اولیه محصول برای بررسی', NOW() - INTERVAL '7 days'),
  ('4', '1403/09/12', '13:00', 'note', 'یادداشت', 'مشتری درخواست تغییرات جزئی در طراحی داشت', NOW() - INTERVAL '0 days');

-- ✅ تمام! جدول activities با UUID آماده است

-- نمایش ساختار جدول
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns
WHERE table_name = 'activities'
ORDER BY ordinal_position;

-- نمایش تعداد رکوردها
SELECT COUNT(*) as total_activities FROM activities;

-- تست یک فعالیت
SELECT * FROM activities LIMIT 1;
