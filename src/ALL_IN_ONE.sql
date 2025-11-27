-- ==========================================
-- 🚀 Loris Studio OS - راه‌اندازی کامل دیتابیس
-- این فایل همه چیز رو یکجا می‌سازه!
-- فقط کپی/پیست کن و Run کن
-- ==========================================

-- ==========================================
-- 1. جدول مشتریان (Customers)
-- ==========================================
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  status TEXT CHECK (status IN ('active', 'inactive', 'lead')) DEFAULT 'lead',
  stage TEXT CHECK (stage IN ('qualification', 'proposal', 'negotiation', 'closed')) DEFAULT 'qualification',
  value DECIMAL,
  assigned_to TEXT,
  brief TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

-- ==========================================
-- 2. جدول پروژه‌ها (Projects)
-- ==========================================
CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT,
  status TEXT CHECK (status IN ('planning', 'in-progress', 'review', 'completed', 'on-hold')) DEFAULT 'planning',
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  start_date DATE,
  end_date DATE,
  budget DECIMAL,
  description TEXT,
  team_members JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_customer ON projects(customer_id);

-- ==========================================
-- 3. جدول اعضای تیم (Team Members)
-- ==========================================
CREATE TABLE IF NOT EXISTS team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  start_date DATE,
  status TEXT CHECK (status IN ('active', 'on-leave', 'inactive')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_email ON team_members(email);

-- ==========================================
-- 4. جدول تسک‌ها (Tasks)
-- ==========================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  assigned_to TEXT,
  status TEXT CHECK (status IN ('todo', 'in-progress', 'review', 'done')) DEFAULT 'todo',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- ==========================================
-- 5. جدول جلسات (Meetings)
-- ==========================================
CREATE TABLE IF NOT EXISTS meetings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER,
  location TEXT,
  type TEXT CHECK (type IN ('internal', 'client', 'planning')) DEFAULT 'internal',
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')) DEFAULT 'scheduled',
  attendees JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_meetings_date ON meetings(date);

-- ==========================================
-- 6. جدول قراردادها (Contracts)
-- ==========================================
CREATE TABLE IF NOT EXISTS contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT,
  amount DECIMAL NOT NULL,
  status TEXT CHECK (status IN ('draft', 'sent', 'signed', 'expired')) DEFAULT 'draft',
  start_date DATE,
  end_date DATE,
  payment_terms TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contracts_customer ON contracts(customer_id);

-- ==========================================
-- 7. جدول پرداخت‌ها (Payments)
-- ==========================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  contract_title TEXT,
  amount DECIMAL NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT CHECK (status IN ('pending', 'paid', 'overdue')) DEFAULT 'pending',
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_due_date ON payments(due_date);

-- ==========================================
-- 8. جدول ایده‌ها (Ideas)
-- ==========================================
CREATE TABLE IF NOT EXISTS ideas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('new', 'reviewing', 'approved', 'rejected')) DEFAULT 'new',
  created_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 9. جدول محصولات (Products)
-- ==========================================
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('concept', 'development', 'testing', 'launched')) DEFAULT 'concept',
  version TEXT DEFAULT '1.0.0',
  roadmap JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 10. Function برای آپدیت خودکار updated_at
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- اعمال trigger به جداول
DROP TRIGGER IF EXISTS update_customers_updated_at ON customers;
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- 11. فعال‌سازی RLS (امنیت)
-- ==========================================
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 12. Policy ها (دسترسی عمومی)
-- ==========================================
-- حذف Policy ها�� قبلی (اگه وجود داشته باشن)
DROP POLICY IF EXISTS "Enable all for authenticated users" ON customers;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON projects;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON team_members;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON tasks;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON meetings;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON contracts;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON payments;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON ideas;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON products;

-- ایجاد Policy های جدید
CREATE POLICY "Enable all for authenticated users" ON customers 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON projects 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON team_members 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON tasks 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON meetings 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON contracts 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON payments 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON ideas 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON products 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ==========================================
-- 13. داده‌های تستی
-- ==========================================

-- مشتریان
INSERT INTO customers (name, company, email, phone, status, stage, value, assigned_to, brief, notes) VALUES
('علی احمدی', 'شرکت فناوری پارس', 'ali@parstech.com', '09121234567', 'active', 'negotiation', 250000000, 'شاهرام', 'طراحی و توسعه اپلیکیشن موبایل فروشگاهی با پنل مدیریت', 'مشتری علاقه‌مند به استفاده از تکنولوژی‌های جدید'),
('مریم کریمی', 'آژانس تبلیغاتی نگین', 'maryam@negin.com', '09129876543', 'active', 'proposal', 180000000, 'رضا', 'ریدیزاین وبسایت و برندینگ', NULL),
('حسین محمدی', 'استارتاپ رشد', 'hossein@roshd.io', '09131111111', 'lead', 'qualification', 150000000, 'سارا', 'توسعه MVP برای پلتفرم آموزشی', NULL),
('فاطمه رضایی', 'شرکت بازرگانی سپهر', 'fateme@sepehr.com', '09141234567', 'active', 'closed', 320000000, 'شاهرام', 'سیستم مدیریت انبار و فروش', NULL),
('امیر حسینی', 'کافه دیجیتال', 'amir@cafedigital.com', '09151234567', 'lead', 'qualification', 80000000, 'محمد', 'وبسایت و سیستم سفارش آنلاین', NULL)
ON CONFLICT (email) DO NOTHING;

-- اعضای تیم
INSERT INTO team_members (name, role, department, email, phone, start_date, status) VALUES
('شاهرام رضایی', 'مدیر فنی', 'توسعه', 'shahram@loris.studio', '09121111111', '2021-03-20', 'active'),
('رضا احمدی', 'توسعه‌دهنده ارشد', 'توسعه', 'reza@loris.studio', '09122222222', '2021-06-05', 'active'),
('سارا کریمی', 'طراح UI/UX', 'طراحی', 'sara@loris.studio', '09123333333', '2022-04-30', 'active'),
('محمد حسینی', 'مدیر پروژه', 'مدیریت', 'mohammad@loris.studio', '09124444444', '2021-08-01', 'active'),
('نیلوفر صادقی', 'طراح گرافیک', 'طراحی', 'niloofar@loris.studio', '09125555555', '2022-10-20', 'active'),
('علی محمدی', 'توسعه‌دهنده فرانت‌اند', 'توسعه', 'ali@loris.studio', '09126666666', '2023-02-05', 'active')
ON CONFLICT (email) DO NOTHING;

-- پروژه‌ها
INSERT INTO projects (name, customer_name, status, progress, start_date, end_date, budget, description, team_members) VALUES
('اپلیکیشن فروشگاهی پارس', 'شرکت فناوری پارس', 'in-progress', 65, '2024-11-10', '2025-02-20', 250000000, 'توسعه اپلیکیشن موبایل فروشگاهی با React Native و پنل ادمین', '["شاهرام", "رضا", "سارا"]'),
('ریدیزاین وبسایت نگین', 'آژانس تبلیغاتی نگین', 'planning', 20, '2024-11-25', '2025-01-05', 180000000, 'طراحی مجدد و پیاده‌سازی وبسایت با Next.js و Tailwind', '["محمد", "نیلوفر"]'),
('پلتفرم آموزشی رشد', 'استارتاپ رشد', 'in-progress', 45, '2024-11-20', '2025-03-10', 150000000, 'ساخت MVP پلتفرم آموزشی آنلاین با ویدیو و کوییز', '["سارا", "علی"]'),
('سیستم مدیریت انبار سپهر', 'شرکت بازرگانی سپهر', 'review', 90, '2024-08-15', '2024-11-30', 320000000, 'سیستم جامع مدیریت انبار، فروش و گزارش‌گیری', '["شاهرام", "رضا", "محمد"]');

-- جلسات
INSERT INTO meetings (title, date, time, duration, location, type, status, attendees) VALUES
('جلسه کیک‌آف پروژه پارس', '2024-12-05', '10:00', 90, 'دفتر تهران', 'client', 'scheduled', '["شاهرام", "رضا", "علی احمدی"]'),
('بررسی پیشرفت پروژه‌ها', '2024-12-06', '14:00', 60, 'آنلاین', 'internal', 'scheduled', '["شاهرام", "رضا", "سارا", "محمد"]'),
('ارائه پروپوزال به نگین', '2024-12-08', '11:00', 120, 'دفتر مشتری', 'client', 'scheduled', '["محمد", "نیلوفر", "مریم کریمی"]'),
('جلسه برنامه‌ریزی اسپرینت', '2024-12-04', '09:00', 60, 'دفتر تهران', 'planning', 'completed', '["شاهرام", "رضا", "محمد"]');

-- قراردادها
INSERT INTO contracts (title, customer_name, amount, status, start_date, end_date, payment_terms) VALUES
('قرارداد توسعه اپلیکیشن پارس', 'شرکت فناوری پارس', 250000000, 'signed', '2024-11-10', '2025-02-20', '5 پرداخت ماهانه'),
('قرارداد ریدیزاین نگین', 'آژانس تبلیغاتی نگین', 180000000, 'sent', '2024-11-25', '2025-01-05', '3 پرداخت'),
('قرارداد سیستم سپهر', 'شرکت بازرگانی سپهر', 320000000, 'signed', '2024-08-15', '2024-11-30', '50% پیش‌پرداخت، 50% تحویل');

-- پرداخت‌ها
INSERT INTO payments (contract_title, amount, due_date, paid_date, status) VALUES
('قرارداد توسعه اپلیکیشن پارس', 50000000, '2024-12-10', NULL, 'pending'),
('قرارداد سیستم سپهر', 160000000, '2024-12-01', NULL, 'pending'),
('قرارداد توسعه اپلیکیشن پارس', 50000000, '2024-11-10', '2024-11-10', 'paid'),
('قرارداد سیستم سپهر', 160000000, '2024-08-20', '2024-08-20', 'paid');

-- ایده‌ها
INSERT INTO ideas (title, description, category, priority, status, created_by) VALUES
('پلتفرم مدیریت پروژه اختصاصی', 'ساخت یک سیستم مدیریت پروژه داخلی با قابلیت‌های سفارشی برای نیازهای خود', 'محصول', 'high', 'reviewing', 'شاهرام'),
('سیستم تایم‌تراکینگ خودکار', 'ابزاری برای ثبت خودکار زمان کار بر روی پروژه‌ها و محاسبه هزینه', 'ابزار', 'medium', 'new', 'رضا'),
('اپلیکیشن موبایل مدیریت تیم', 'نسخه موبایل برای مدیریت سریع پروژه‌ها و تیم در هر زمان و مکان', 'محصول', 'high', 'approved', 'سارا'),
('سیستم یکپارچه فاکتور و حسابداری', 'ماژول حسابداری کامل برای صدور فاکتور و مدیریت مالی', 'فیچر', 'medium', 'new', 'محمد');

-- محصولات
INSERT INTO products (name, description, status, version, roadmap) VALUES
('Loris Studio OS', 'سیستم عامل مدیریتی داخلی شرکت برای مدیریت پروژه، CRM، مالی و HR', 'development', '1.0.0', '[
  {"id": "1", "title": "فاز 1: داشبورد و CRM", "status": "completed", "dueDate": "1403/09/01"},
  {"id": "2", "title": "فاز 2: مدیریت پروژه", "status": "in-progress", "dueDate": "1403/10/01"},
  {"id": "3", "title": "فاز 3: امور مالی", "status": "planned", "dueDate": "1403/11/01"},
  {"id": "4", "title": "فاز 4: منابع انسانی", "status": "planned", "dueDate": "1403/12/01"}
]'),
('Loris Design System', 'سیستم طراحی یکپارچه برای پروژه‌های شرکت با کامپوننت‌های آماده', 'launched', '2.1.0', '[
  {"id": "1", "title": "نسخه 2.0", "status": "completed", "dueDate": "1403/07/01"},
  {"id": "2", "title": "نسخه 2.1", "status": "completed", "dueDate": "1403/08/15"},
  {"id": "3", "title": "نسخه 2.2", "status": "in-progress", "dueDate": "1403/10/01"}
]');

-- ==========================================
-- ✅ تمام! بررسی نتیجه
-- ==========================================
SELECT 'customers' as table_name, COUNT(*) as count FROM customers
UNION ALL
SELECT 'projects', COUNT(*) FROM projects
UNION ALL
SELECT 'team_members', COUNT(*) FROM team_members
UNION ALL
SELECT 'meetings', COUNT(*) FROM meetings
UNION ALL
SELECT 'contracts', COUNT(*) FROM contracts
UNION ALL
SELECT 'payments', COUNT(*) FROM payments
UNION ALL
SELECT 'ideas', COUNT(*) FROM ideas
UNION ALL
SELECT 'products', COUNT(*) FROM products;

-- ==========================================
-- 🎉 موفق! دیتابیس آماده است!
-- ==========================================
