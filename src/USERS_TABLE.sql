-- 👥 جدول کاربران (Users)
-- این جدول برای ذخیره اطلاعات کاربران سیستم است

-- ساخت جدول users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL, -- در پروداکشن باید hash شود
  role VARCHAR(100) DEFAULT 'کاربر',
  location VARCHAR(255),
  phone VARCHAR(50),
  bio TEXT,
  avatar TEXT, -- Base64 یا URL
  status VARCHAR(20) DEFAULT 'active', -- active, inactive
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایندکس برای بهبود سرعت
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- فعال کردن Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی عمومی (برای تست)
CREATE POLICY "Allow all access to users" ON users
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- یا می‌تونی RLS رو غیرفعال کنی:
-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- کاربر پیش‌فرض (Admin)
INSERT INTO users (name, email, password, role, location, phone, bio, avatar, status)
VALUES 
(
  'ش��هرام رضایی',
  'admin@loris.studio',
  'admin123', -- ⚠️ رمز ساده برای تست - در پروداکشن باید hash کنی
  'مدیر فنی',
  'تهران',
  '09121234567',
  'مدیر فنی و توسعه‌دهنده ارشد لوریس استودیو',
  '',
  'active'
),
(
  'علی محمدی',
  'ali@loris.studio',
  '123456',
  'توسعه‌دهنده فرانت‌اند',
  'تهران',
  '09129876543',
  'متخصص React و TypeScript',
  '',
  'active'
),
(
  'مریم احمدی',
  'maryam@loris.studio',
  '123456',
  'طراح UI/UX',
  'اصفهان',
  '09131234567',
  'طراح رابط کاربری و تجربه کاربری',
  '',
  'active'
);

-- نمایش کاربران
SELECT id, name, email, role, status FROM users;
