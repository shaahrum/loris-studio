# 👥 Schema جداول منابع انسانی (HR)

برای اینکه سیستم مدیریت تیم، حقوق و گزارش کارها کار کنه، باید جداول زیر رو در Supabase ایجاد کنی.

## 1️⃣ جدول team_members (اعضای تیم)

```sql
-- ساخت جدول اعضای تیم
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  salary BIGINT DEFAULT 0,
  hire_date DATE,
  status TEXT CHECK (status IN ('active', 'inactive', 'on-leave')) DEFAULT 'active',
  skills TEXT,
  bio TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایجاد Index
CREATE INDEX IF NOT EXISTS idx_team_members_status ON team_members(status);
CREATE INDEX IF NOT EXISTS idx_team_members_name ON team_members(name);

-- فعال‌سازی RLS
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی
CREATE POLICY "Enable all access for authenticated users" ON team_members
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger برای آپدیت updated_at
CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### فیلدهای team_members

| فیلد | نوع | توضیحات |
|------|-----|---------|
| `id` | UUID | شناسه یونیک |
| `name` | TEXT | نام و نام خانوادگی |
| `role` | TEXT | نقش سازمانی |
| `email` | TEXT | ایمیل |
| `phone` | TEXT | شماره تماس |
| `salary` | BIGINT | حقوق ماهیانه (تومان) |
| `hire_date` | DATE | تاریخ استخدام |
| `status` | TEXT | وضعیت: active, inactive, on-leave |
| `skills` | TEXT | مهارت‌ها |
| `bio` | TEXT | بیوگرافی |
| `avatar` | TEXT | آدرس عکس پروفایل |

---

## 2️⃣ جدول salaries (حقوق و دستمزد)

```sql
-- ساخت جدول حقوق
CREATE TABLE IF NOT EXISTS salaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_member_id UUID REFERENCES team_members(id) ON DELETE SET NULL,
  member_name TEXT NOT NULL,
  amount BIGINT DEFAULT 0,
  bonus BIGINT DEFAULT 0,
  deductions BIGINT DEFAULT 0,
  payment_date DATE,
  payment_month TEXT NOT NULL,
  status TEXT CHECK (status IN ('pending', 'paid', 'delayed')) DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایجاد Index
CREATE INDEX IF NOT EXISTS idx_salaries_team_member ON salaries(team_member_id);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(payment_month);
CREATE INDEX IF NOT EXISTS idx_salaries_status ON salaries(status);

-- فعال‌سازی RLS
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی
CREATE POLICY "Enable all access for authenticated users" ON salaries
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger برای آپدیت updated_at
CREATE TRIGGER update_salaries_updated_at
  BEFORE UPDATE ON salaries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### فیلدهای salaries

| فیلد | نوع | توضیحات |
|------|-----|---------|
| `id` | UUID | شناسه یونیک |
| `team_member_id` | UUID | ارجاع به جدول team_members |
| `member_name` | TEXT | نام فرد |
| `amount` | BIGINT | حقوق پایه (تومان) |
| `bonus` | BIGINT | پاداش و اضافه‌کار (تومان) |
| `deductions` | BIGINT | کسورات (تومان) |
| `payment_date` | DATE | تاریخ پرداخت |
| `payment_month` | TEXT | ماه حقوق (مثال: 2024-03) |
| `status` | TEXT | وضعیت: pending, paid, delayed |
| `notes` | TEXT | یادداشت |

---

## 3️⃣ جدول work_reports (گزارش کارها)

```sql
-- ساخت جدول گزارش کارها
CREATE TABLE IF NOT EXISTS work_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_member_id UUID REFERENCES team_members(id) ON DELETE SET NULL,
  member_name TEXT NOT NULL,
  report_date DATE NOT NULL,
  hours_worked NUMERIC(5,2) DEFAULT 0,
  tasks_completed TEXT NOT NULL,
  challenges TEXT,
  notes TEXT,
  report_type TEXT CHECK (report_type IN ('daily', 'weekly', 'monthly')) DEFAULT 'daily',
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایجاد Index
CREATE INDEX IF NOT EXISTS idx_work_reports_team_member ON work_reports(team_member_id);
CREATE INDEX IF NOT EXISTS idx_work_reports_date ON work_reports(report_date DESC);
CREATE INDEX IF NOT EXISTS idx_work_reports_type ON work_reports(report_type);

-- فعال‌سازی RLS
ALTER TABLE work_reports ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی
CREATE POLICY "Enable all access for authenticated users" ON work_reports
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger برای آپدیت updated_at
CREATE TRIGGER update_work_reports_updated_at
  BEFORE UPDATE ON work_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### فیلدهای work_reports

| فیلد | نوع | توضیحات |
|------|-----|---------|
| `id` | UUID | شناسه یونیک |
| `team_member_id` | UUID | ارجاع به جدول team_members |
| `member_name` | TEXT | نام فرد |
| `report_date` | DATE | تاریخ گزارش |
| `hours_worked` | NUMERIC | ساعات کار |
| `tasks_completed` | TEXT | وظایف انجام شده |
| `challenges` | TEXT | چالش‌ها و موانع |
| `notes` | TEXT | یادداشت اضافی |
| `report_type` | TEXT | نوع: daily, weekly, monthly |
| `file_url` | TEXT | فایل ضمیمه |

---

## 🚀 اجرای همه جداول یکجا

```sql
-- اگه trigger function وجود نداره، اول اون رو بساز
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- بعد همه جداول رو یکجا اجرا کن
-- (کدهای بالا رو به ترتیب کپی کن)
```

---

## 📊 Query های مفید

### میانگین حقوق تیم
```sql
SELECT AVG(salary) as avg_salary
FROM team_members
WHERE status = 'active' AND salary > 0;
```

### کل هزینه حقوق ماه جاری
```sql
SELECT 
  SUM(amount + bonus - deductions) as total_salary
FROM salaries
WHERE payment_month = '2024-03'
  AND status = 'paid';
```

### گزارش کارکرد هفته جاری
```sql
SELECT 
  member_name,
  SUM(hours_worked) as total_hours
FROM work_reports
WHERE report_date >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY member_name
ORDER BY total_hours DESC;
```

### پرکارترین اعضای تیم (ماه جاری)
```sql
SELECT 
  tm.name,
  tm.role,
  SUM(wr.hours_worked) as total_hours,
  COUNT(wr.id) as report_count
FROM team_members tm
LEFT JOIN work_reports wr ON tm.id = wr.team_member_id
WHERE wr.report_date >= DATE_TRUNC('month', CURRENT_DATE)
GROUP BY tm.id, tm.name, tm.role
ORDER BY total_hours DESC
LIMIT 10;
```

---

## ⚠️ نکات مهم

1. **Storage**: برای ذخیره فایل‌های گزارش کار از همان bucket قراردادها (`loris-contracts`) استفاده می‌کنیم.

2. **Salary Calculation**: مبلغ نهایی قابل پرداخت = `amount + bonus - deductions`

3. **Report Types**:
   - `daily`: گزارش روزانه
   - `weekly`: گزارش هفتگی  
   - `monthly`: گزارش ماهانه

4. **Status Values**:
   - Team Members: `active`, `inactive`, `on-leave`
   - Salaries: `pending`, `paid`, `delayed`

5. **امنیت**: در محیط Production حتماً Policy های RLS رو محدودتر کن.
