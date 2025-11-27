-- جدول فایل‌های پروژه
-- این جدول برای ذخیره فایل‌های مرتبط با هر پروژه استفاده می‌شود

-- ساخت جدول project_files
CREATE TABLE IF NOT EXISTS project_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT DEFAULT 'document',
  size TEXT,
  description TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ایجاد ایندکس برای جستجوی سریع‌تر
CREATE INDEX IF NOT EXISTS idx_project_files_project_id ON project_files(project_id);
CREATE INDEX IF NOT EXISTS idx_project_files_type ON project_files(type);
CREATE INDEX IF NOT EXISTS idx_project_files_uploaded_at ON project_files(uploaded_at DESC);

-- فعال‌سازی Row Level Security
ALTER TABLE project_files ENABLE ROW LEVEL SECURITY;

-- سیاست دسترسی: همه کاربران می‌توانند فایل‌ها را ببینند
CREATE POLICY "همه می‌توانند فایل‌ها را ببینند"
  ON project_files
  FOR SELECT
  USING (true);

-- سیاست دسترسی: همه کاربران می‌توانند فایل اضافه کنند
CREATE POLICY "همه می‌توانند فایل اضافه کنند"
  ON project_files
  FOR INSERT
  WITH CHECK (true);

-- سیاست دسترسی: همه کاربران می‌توانند فایل‌ها را ویرایش کنند
CREATE POLICY "همه می‌توانند فایل‌ها را ویرایش کنند"
  ON project_files
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- سیاست دسترسی: همه کاربران می‌توانند فایل‌ها را حذف کنند
CREATE POLICY "همه می‌توانند فایل‌ها را حذف کنند"
  ON project_files
  FOR DELETE
  USING (true);

-- نمونه داده برای تست
INSERT INTO project_files (project_id, name, url, type, size, description)
SELECT 
  id as project_id,
  'نمونه فایل قرارداد.pdf' as name,
  'https://example.com/sample-contract.pdf' as url,
  'document' as type,
  '1.2 MB' as size,
  'قرارداد نمونه پروژه' as description
FROM projects
LIMIT 1
ON CONFLICT DO NOTHING;

-- نمایش اطلاعات
SELECT 
  'جدول project_files با موفقیت ساخته شد ✅' as status,
  COUNT(*) as total_files
FROM project_files;
