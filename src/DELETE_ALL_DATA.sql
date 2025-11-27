-- ==========================================
-- ⚠️ حذف همه داده‌ها و جداول
-- ==========================================
-- هشدار: این فایل همه چیز رو پاک می‌کنه!
-- فقط زمانی استفاده کن که می‌خوای از نو شروع کنی
-- ==========================================

-- حذف Policy ها
DROP POLICY IF EXISTS "Enable all for authenticated users" ON customers;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON projects;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON team_members;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON tasks;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON meetings;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON contracts;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON payments;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON ideas;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON products;

-- حذف جداول (به ترتیب وابستگی)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS contracts CASCADE;
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS ideas CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;
DROP TABLE IF EXISTS customers CASCADE;

-- حذف Function
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;

-- ✅ تمام! همه چیز پاک شد
SELECT 'همه جداول و داده‌ها حذف شدند!' as message;
