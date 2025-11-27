-- ⚡ راه حل سریع: فقط حذف policy و ساخت دوباره

-- حذف policy قدیمی
DROP POLICY IF EXISTS "Allow all access to users" ON users;

-- ساخت policy جدید
CREATE POLICY "Allow all access to users"
ON users
FOR ALL
USING (true)
WITH CHECK (true);

-- ✅ تمام!
