-- جدول تنظیمات سیستم
CREATE TABLE IF NOT EXISTS settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایندکس برای جستجوی سریع
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- RLS policies
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON settings
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON settings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON settings
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all users" ON settings
  FOR DELETE USING (true);

-- داده‌های پیش‌فرض
INSERT INTO settings (key, value) VALUES
  ('organization_name', '"Loris Studio"'::jsonb),
  ('organization_id', '"1234567890"'::jsonb),
  ('organization_address', '"تهران، خیابان ولیعصر"'::jsonb),
  ('organization_phone', '"021-12345678"'::jsonb),
  ('organization_email', '"info@loris.studio"'::jsonb),
  ('notification_email', 'true'::jsonb),
  ('notification_project', 'true'::jsonb),
  ('notification_meeting', 'true'::jsonb),
  ('notification_finance', 'true'::jsonb),
  ('notification_team', 'true'::jsonb)
ON CONFLICT (key) DO NOTHING;
