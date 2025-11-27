-- ========================================
-- 🎯 راه‌اندازی ساده دیتابیس Loris Studio OS
-- ========================================
-- این فایل رو مرحله به مرحله اجرا کن

-- ✅ قدم 1: پاک کردن جداول قدیمی (اگه وجود داره)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS contracts CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS ideas CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS settings CASCADE;

-- ========================================
-- ✅ قدم 2: ساخت جداول
-- ========================================

-- 1️⃣ جدول مشتریان
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  stage TEXT DEFAULT 'qualification' CHECK (stage IN ('qualification', 'proposal', 'negotiation', 'closed')),
  source TEXT,
  country TEXT DEFAULT 'ایران',
  city TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2️⃣ جدول پروژه‌ها
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT,
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'in-progress', 'review', 'completed', 'on-hold')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  start_date DATE,
  end_date DATE,
  budget BIGINT DEFAULT 0,
  description TEXT,
  team_members TEXT[],
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3️⃣ جدول تسک‌ها
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'todo' CHECK (status IN ('todo', 'in-progress', 'review', 'done')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  assigned_to TEXT,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4️⃣ جدول اعضای تیم
CREATE TABLE team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT DEFAULT 'developer' CHECK (role IN ('manager', 'developer', 'designer', 'project-manager')),
  department TEXT,
  hire_date DATE,
  salary BIGINT,
  projects TEXT[],
  skills TEXT[],
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5️⃣ جدول جلسات
CREATE TABLE meetings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  duration INTEGER DEFAULT 60,
  location TEXT,
  attendees TEXT[],
  description TEXT,
  type TEXT DEFAULT 'internal' CHECK (type IN ('internal', 'client', 'review', 'planning', 'partner')),
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6️⃣ جدول قراردادها
CREATE TABLE contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  amount BIGINT NOT NULL,
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'signed', 'expired')),
  terms TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7️⃣ جدول پرداخت‌ها
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID REFERENCES contracts(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  amount BIGINT NOT NULL,
  due_date DATE,
  paid_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  description TEXT,
  payment_method TEXT,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8️⃣ جدول ایده‌ها
CREATE TABLE ideas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'feature' CHECK (category IN ('feature', 'product', 'improvement', 'research')),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'approved', 'rejected', 'in-progress')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  votes INTEGER DEFAULT 0,
  author TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9️⃣ جدول محصولات
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  price BIGINT DEFAULT 0,
  status TEXT DEFAULT 'development' CHECK (status IN ('development', 'beta', 'live', 'deprecated')),
  version TEXT DEFAULT '1.0.0',
  users_count INTEGER DEFAULT 0,
  revenue BIGINT DEFAULT 0,
  launch_date DATE,
  features TEXT[],
  technologies TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🔟 جدول تنظیمات
CREATE TABLE settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- ✅ قدم 3: ایجاد Indexes برای سرعت بیشتر
-- ========================================

CREATE INDEX idx_customers_stage ON customers(stage);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_customer_id ON projects(customer_id);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_meetings_date ON meetings(date);
CREATE INDEX idx_contracts_customer_id ON contracts(customer_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_due_date ON payments(due_date);

-- ========================================
-- ✅ قدم 4: تنظیم Row Level Security (RLS)
-- ========================================

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- ایجاد Policies برای دسترسی کامل (برای توسعه)
CREATE POLICY "Enable all for customers" ON customers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for projects" ON projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for tasks" ON tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for team_members" ON team_members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for meetings" ON meetings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for contracts" ON contracts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for payments" ON payments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for ideas" ON ideas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for products" ON products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for settings" ON settings FOR ALL USING (true) WITH CHECK (true);

-- ========================================
-- ✅ قدم 5: درج داده‌های نمونه
-- ========================================

-- مشتریان نمونه
INSERT INTO customers (name, company, email, phone, stage, source, city) VALUES
  ('علی احمدی', 'شرکت تکنولوژی پارس', 'ali@pars.tech', '09121234567', 'proposal', 'website', 'تهران'),
  ('سارا محمدی', 'استودیو طراحی نوین', 'sara@novin.studio', '09129876543', 'negotiation', 'referral', 'اصفهان'),
  ('رضا کریمی', 'شرکت فناوری هوشمند', 'reza@smart.tech', '09123456789', 'closed', 'linkedin', 'شیراز');

-- پروژه‌های نمونه
INSERT INTO projects (name, customer_name, status, progress, start_date, end_date, budget, description) VALUES
  ('سیستم مدیریت انبار', 'شرکت تکنولوژی پارس', 'in-progress', 65, '2024-01-15', '2024-06-30', 500000000, 'توسعه سیستم جامع مدیریت انبار'),
  ('اپلیکیشن موبایل فروشگاه', 'استودیو طراحی نوین', 'planning', 15, '2024-03-01', '2024-08-15', 750000000, 'اپلیکیشن فروشگاهی برای iOS و Android'),
  ('وب‌سایت شرکتی', 'شرکت فناوری هوشمند', 'completed', 100, '2023-11-01', '2024-01-20', 300000000, 'طراحی و توسعه وب‌سایت شرکتی');

-- اعضای تیم نمونه
INSERT INTO team_members (name, email, role, phone) VALUES
  ('شاهرام رضایی', 'shahram@loris.studio', 'manager', '09121111111'),
  ('مهدی صادقی', 'mehdi@loris.studio', 'developer', '09122222222'),
  ('زهرا احمدی', 'zahra@loris.studio', 'designer', '09123333333'),
  ('امیر حسینی', 'amir@loris.studio', 'project-manager', '09124444444');

-- جلسات نمونه
INSERT INTO meetings (title, date, time, duration, type, attendees, location) VALUES
  ('جلسه بررسی پروژه انبار', CURRENT_DATE, '10:00', 60, 'internal', ARRAY['شاهرام', 'مهدی', 'امیر'], 'اتاق کنفرانس'),
  ('میتینگ با مشتری پارس', CURRENT_DATE + 1, '14:00', 90, 'client', ARRAY['علی احمدی', 'شاهرام'], 'Google Meet'),
  ('ریویو طراحی اپلیکیشن', CURRENT_DATE + 2, '11:00', 120, 'review', ARRAY['زهرا', 'سارا محمدی'], 'اتاق طراحی');

-- قراردادها نمونه
INSERT INTO contracts (customer_name, amount, start_date, status) VALUES
  ('شرکت تکنولوژی پارس', 500000000, '2024-01-15', 'signed'),
  ('استودیو طراحی نوین', 750000000, '2024-03-01', 'sent');

-- پرداخت‌ها نمونه
INSERT INTO payments (amount, due_date, status, description) VALUES
  (250000000, CURRENT_DATE - 10, 'paid', 'پیش‌پرداخت پروژه انبار'),
  (375000000, CURRENT_DATE + 30, 'pending', 'قسط اول پروژه اپلیکیشن'),
  (150000000, CURRENT_DATE + 60, 'pending', 'قسط دوم پروژه انبار');

-- ایده‌ها نمونه
INSERT INTO ideas (title, description, category, status, priority, author) VALUES
  ('سیستم تیکتینگ داخلی', 'ساخت سیستم مدیریت تیکت‌های پشتیبانی', 'feature', 'reviewing', 'high', 'شاهرام رضایی'),
  ('پلتفرم آموزش آنلاین', 'توسعه پلتفرم جامع برای آموزش‌های آنلاین', 'product', 'new', 'medium', 'مهدی صادقی'),
  ('بهبود سیستم گزارش‌گیری', 'اضافه کردن قابلیت‌های پیشرفته به سیستم گزارش‌گیری', 'improvement', 'approved', 'high', 'امیر حسینی');

-- محصولات نمونه
INSERT INTO products (name, description, category, status, price, version, users_count) VALUES
  ('Loris CRM', 'سیستم مدیریت ارتباط با مشتری', 'SaaS', 'live', 5000000, '2.3.1', 150),
  ('Loris Projects', 'سیستم مدیریت پروژه', 'SaaS', 'live', 3000000, '1.8.5', 85),
  ('Loris Analytics', 'سیستم تحلیل و گزارش‌گیری', 'SaaS', 'beta', 4000000, '0.9.2', 25);

-- تنظیمات نمونه
INSERT INTO settings (key, value) VALUES
  ('organization_name', '"Loris Studio"'),
  ('organization_id', '"1234567890"'),
  ('organization_address', '"تهران، خیابان ولیعصر"'),
  ('organization_phone', '"021-12345678"'),
  ('organization_email', '"info@loris.studio"'),
  ('notification_email', 'true'),
  ('notification_project', 'true'),
  ('notification_meeting', 'true'),
  ('notification_finance', 'true'),
  ('notification_team', 'true');

-- ========================================
-- ✅ تمام! دیتابیس آماده است
-- ========================================
