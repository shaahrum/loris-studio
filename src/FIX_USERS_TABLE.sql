-- 🔧 FIX: حل مشکل جدول users که از قبل وجود داره
-- این فایل policy رو حذف میکنه و دوباره میسازه

-- 1️⃣ حذف policy قدیمی (اگه وجود داره)
DROP POLICY IF EXISTS "Allow all access to users" ON users;

-- 2️⃣ اضافه کردن ستون‌های جدید (اگه وجود ندارن)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS phone TEXT;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS location TEXT;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS bio TEXT;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS avatar TEXT;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3️⃣ ساخت policy جدید
CREATE POLICY "Allow all access to users"
ON users
FOR ALL
USING (true)
WITH CHECK (true);

-- 4️⃣ فعال‌سازی RLS (اگه غیرفعال باشه)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- ✅ تمام! حالا جدول users آماده است

-- نمایش ساختار نهایی
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;
