# 🚀 راهنمای کامل راه‌اندازی Supabase برای Loris Studio OS

## 📋 فهرست مطالب
1. [ساخت حساب کاربری](#مرحله-1-ساخت-حساب-کاربری)
2. [ساخت پروژه جدید](#مرحله-2-ساخت-پروژه-جدید)
3. [دریافت API Keys](#مرحله-3-دریافت-api-keys)
4. [ساخت دیتابیس](#مرحله-4-ساخت-جداول-دیتابیس)
5. [تنظیمات امنیتی](#مرحله-5-تنظیمات-امنیتی-rls)
6. [اتصال به React](#مرحله-6-اتصال-به-پروژه-react)
7. [تست اتصال](#مرحله-7-تست-اتصال)

---

## مرحله 1: ساخت حساب کاربری

### 1.1 ورود به سایت
1. به آدرس [https://supabase.com](https://supabase.com) بروید
2. روی دکمه **"Start your project"** کلیک کنید
3. یکی از روش‌های زیر را انتخاب کنید:
   - **GitHub** (پیشنهادی)
   - **Google**
   - **Email**

### 1.2 تایید ایمیل
- اگر با ایمیل ثبت‌نام کردید، یک لینک تایید به ایمیلتان ارسال می‌شود
- روی لینک کلیک کنید تا حسابتان فعال شود

---

## مرحله 2: ساخت پروژه جدید

### 2.1 ساخت Organization
اولین بار که وارد می‌شوید باید یک Organization بسازید:

1. **نام Organization**: `Loris Studio` (یا هر نامی که دوست دارید)
2. روی **Create organization** کلیک کنید

### 2.2 ساخت پروژه
1. روی **New Project** کلیک کنید
2. اطلاعات زیر را پر کنید:

```
📝 نام پروژه: loris-studio-os
🔐 رمز عبور دیتابیس: یک رمز قوی (حداقل 12 کاراکتر)
   مثال: MyStr0ngP@ssw0rd2024!
   
   ⚠️ مهم: این رمز را یادداشت کنید! دوباره نمایش داده نمی‌شود
   
🌍 منطقه (Region): 
   - اگر در ایران هستید: Frankfurt یا Singapore
   - برای سرعت بهتر نزدیک‌ترین منطقه را انتخاب کنید
   
💰 پلن: Free (رایگان)
```

3. روی **Create new project** کلیک کنید
4. **صبر کنید** تا پروژه ساخته شود (حدود 1-2 دقیقه)

---

## مرحله 3: دریافت API Keys

### 3.1 رفتن به تنظیمات
1. بعد از ساخت پروژه، به داشبورد می‌روید
2. از منوی سمت چپ، روی **⚙️ Settings** کلیک کنید
3. روی **API** کلیک کنید

### 3.2 کپی کردن کلیدها
دو مورد مهم را کپی و ذخیره کنید:

```
📍 Project URL:
https://xxxxxxxxxx.supabase.co

🔑 anon/public key:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6...

⚠️ این دو مورد را در یک فایل متنی ذخیره کنید
```

**نکته امنیتی:**
- ✅ `anon/public key` رو می‌تونید در کد فرانت‌اند استفاده کنید (امن است)
- ❌ `service_role key` رو هرگز در فرانت‌اند استفاده نکنید (خطرناک!)

---

## مرحله 4: ساخت جداول دیتابیس

### 4.1 رفتن به SQL Editor
1. از منوی سمت چپ، روی **🔧 SQL Editor** کلیک کنید
2. روی **+ New query** کلیک کنید

### 4.2 اجرای SQL برای ساخت جداول

کد زیر را **کپی** کنید و در SQL Editor **پیست** کنید:

```sql
-- ==========================================
-- 1. جدول مشتریان (Customers)
-- ==========================================
CREATE TABLE customers (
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

-- ایجاد Index برای سرعت بیشتر
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_customers_email ON customers(email);

-- ==========================================
-- 2. جدول پروژه‌ها (Projects)
-- ==========================================
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT, -- برای نمایش سریع
  status TEXT CHECK (status IN ('planning', 'in-progress', 'review', 'completed', 'on-hold')) DEFAULT 'planning',
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  start_date DATE,
  end_date DATE,
  budget DECIMAL,
  description TEXT,
  team_members JSONB DEFAULT '[]'::jsonb, -- آرایه‌ای از اسامی تیم
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_customer ON projects(customer_id);

-- ==========================================
-- 3. جدول اعضای تیم (Team Members)
-- ==========================================
CREATE TABLE team_members (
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

CREATE INDEX idx_team_email ON team_members(email);

-- ==========================================
-- 4. جدول تسک‌ها (Tasks)
-- ==========================================
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  assigned_to TEXT, -- نام عضو تیم
  status TEXT CHECK (status IN ('todo', 'in-progress', 'review', 'done')) DEFAULT 'todo',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);

-- ==========================================
-- 5. جدول جلسات (Meetings)
-- ==========================================
CREATE TABLE meetings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER, -- به دقیقه
  location TEXT,
  type TEXT CHECK (type IN ('internal', 'client', 'planning')) DEFAULT 'internal',
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')) DEFAULT 'scheduled',
  attendees JSONB DEFAULT '[]'::jsonb, -- آرایه‌ای از حاضرین
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_meetings_date ON meetings(date);

-- ==========================================
-- 6. جدول قراردادها (Contracts)
-- ==========================================
CREATE TABLE contracts (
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

CREATE INDEX idx_contracts_customer ON contracts(customer_id);

-- ==========================================
-- 7. جدول پرداخت‌ها (Payments)
-- ==========================================
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  contract_title TEXT,
  amount DECIMAL NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT CHECK (status IN ('pending', 'paid', 'overdue')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_due_date ON payments(due_date);

-- ==========================================
-- 8. جدول ایده‌ها (Ideas)
-- ==========================================
CREATE TABLE ideas (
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
CREATE TABLE products (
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
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 4.3 اجرای کد
1. روی دکمه **▶️ Run** (یا Ctrl+Enter) کلیک کنید
2. اگر موفق بود، پیام **Success. No rows returned** نمایش داده می‌شود
3. ✅ جداول شما ساخته شدند!

### 4.4 بررسی جداول
1. از منوی سمت چپ، روی **📊 Table Editor** کلیک کنید
2. باید لیست جداول را ببینید:
   - customers
   - projects
   - team_members
   - tasks
   - meetings
   - contracts
   - payments
   - ideas
   - products

---

## مرحله 5: تنظیمات امنیتی (RLS)

### 5.1 فعال‌سازی Row Level Security

**چرا RLS مهم است؟**
- جلوگیری از دسترسی غیرمجاز به داده‌ها
- کنترل دسترسی در سطح سطر (Row)
- امنیت بیشتر برای اپلیکیشن شما

### 5.2 اجرای Policy ها

در SQL Editor یک query جدید بسازید و کد زیر را اجرا کنید:

```sql
-- ==========================================
-- فعال‌سازی RLS برای همه جداول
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
-- Policy برای مشتریان (Customers)
-- ==========================================

-- خواندن: همه کاربران احراز هویت شده
CREATE POLICY "Allow authenticated read on customers"
  ON customers FOR SELECT
  TO authenticated
  USING (true);

-- ایجاد: همه کاربران احراز هویت شده
CREATE POLICY "Allow authenticated insert on customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- آپدیت: همه کاربران احراز هویت شده
CREATE POLICY "Allow authenticated update on customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (true);

-- حذف: همه کاربران احراز هویت شده
CREATE POLICY "Allow authenticated delete on customers"
  ON customers FOR DELETE
  TO authenticated
  USING (true);

-- ==========================================
-- Policy برای پروژه‌ها (Projects)
-- ==========================================
CREATE POLICY "Allow authenticated read on projects"
  ON projects FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated insert on projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update on projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated delete on projects"
  ON projects FOR DELETE
  TO authenticated
  USING (true);

-- ==========================================
-- Policy برای بقیه جداول (به همین صورت)
-- ==========================================

-- Tasks
CREATE POLICY "Allow authenticated all on tasks"
  ON tasks FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Team Members
CREATE POLICY "Allow authenticated all on team_members"
  ON team_members FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Meetings
CREATE POLICY "Allow authenticated all on meetings"
  ON meetings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Contracts
CREATE POLICY "Allow authenticated all on contracts"
  ON contracts FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Payments
CREATE POLICY "Allow authenticated all on payments"
  ON payments FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Ideas
CREATE POLICY "Allow authenticated all on ideas"
  ON ideas FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Products
CREATE POLICY "Allow authenticated all on products"
  ON products FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
```

**توضیح:**
- `TO authenticated`: فقط کاربران لاگین کرده دسترسی دارند
- `USING (true)`: همه رکوردها قابل دسترسی هستند
- می‌توانید بعداً Policy های پیچیده‌تر اضافه کنید

---

## مرحله 6: اتصال به پروژه React

### 6.1 ساخت فایل کانفیگ Supabase

فایل `/lib/supabase.ts` را بسازید:

```typescript
import { createClient } from '@supabase/supabase-js'

// ⚠️ این مقادیر را با مقادیر واقعی خود جایگزین کنید
const supabaseUrl = 'https://xxxxxxxxxx.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Type های TypeScript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      customers: {
        Row: {
          id: string
          name: string
          company: string | null
          email: string
          phone: string | null
          status: 'active' | 'inactive' | 'lead'
          stage: 'qualification' | 'proposal' | 'negotiation' | 'closed'
          value: number | null
          assigned_to: string | null
          brief: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          company?: string | null
          email: string
          phone?: string | null
          status?: 'active' | 'inactive' | 'lead'
          stage?: 'qualification' | 'proposal' | 'negotiation' | 'closed'
          value?: number | null
          assigned_to?: string | null
          brief?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          company?: string | null
          email?: string
          phone?: string | null
          status?: 'active' | 'inactive' | 'lead'
          stage?: 'qualification' | 'proposal' | 'negotiation' | 'closed'
          value?: number | null
          assigned_to?: string | null
          brief?: string | null
          notes?: string | null
          updated_at?: string
        }
      }
      // می‌توانید برای جداول دیگر هم تعریف کنید
    }
  }
}
```

### 6.2 آپدیت کامپوننت CRMList برای استفاده از Supabase

فایل `/components/CRMList.tsx` را ویرایش کنید:

```typescript
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, Filter, Eye } from 'lucide-react';
import { Customer } from '../types';

interface CRMListProps {
  onViewCustomer: (customer: Customer) => void;
}

export function CRMList({ onViewCustomer }: CRMListProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // بارگذاری مشتریان از Supabase
  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // تبدیل داده‌های Supabase به فرمت Customer
      const formattedCustomers: Customer[] = (data || []).map(item => ({
        id: item.id,
        name: item.name,
        company: item.company || '',
        email: item.email,
        phone: item.phone || '',
        status: item.status as any,
        stage: item.stage as any,
        value: item.value || undefined,
        assignedTo: item.assigned_to || '',
        createdAt: new Date(item.created_at).toLocaleDateString('fa-IR'),
        brief: item.brief || undefined,
        notes: item.notes || undefined,
      }));

      setCustomers(formattedCustomers);
    } catch (error) {
      console.error('Error loading customers:', error);
      alert('خطا در بارگذاری مشتریان');
    } finally {
      setLoading(false);
    }
  }

  // نمایش Loading
  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[hsl(var(--color-accent))]"></div>
          <p className="mt-4 text-[hsl(var(--color-text-secondary))]">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  // بقیه کد کامپوننت بدون تغییر...
  // فقط از state customers استفاده می‌کند که حالا از Supabase می‌آید
}
```

### 6.3 افزودن مشتری جدید

تابع زیر را به کامپوننت اضافه کنید:

```typescript
async function addCustomer(customerData: {
  name: string;
  company: string;
  email: string;
  phone: string;
  status: string;
  stage: string;
}) {
  try {
    const { error } = await supabase
      .from('customers')
      .insert({
        name: customerData.name,
        company: customerData.company,
        email: customerData.email,
        phone: customerData.phone,
        status: customerData.status,
        stage: customerData.stage,
      });

    if (error) throw error;

    alert('مشتری با موفقیت اضافه شد');
    loadCustomers(); // رفرش لیست
  } catch (error: any) {
    console.error('Error adding customer:', error);
    alert('خطا در افزودن مشتری: ' + error.message);
  }
}
```

---

## مرحله 7: تست اتصال

### 7.1 افزودن داده تستی

از SQL Editor استفاده کنید:

```sql
-- افزودن چند مشتری تستی
INSERT INTO customers (name, company, email, phone, status, stage, value, assigned_to, brief) VALUES
('علی احمدی', 'شرکت فناوری پارس', 'ali@parstech.com', '09121234567', 'active', 'negotiation', 250000000, 'شاهرام', 'طراحی و توسعه اپلیکیشن موبایل'),
('مریم کریمی', 'آژانس نگین', 'maryam@negin.com', '09129876543', 'active', 'proposal', 180000000, 'رضا', 'ریدیزاین وبسایت'),
('حسین محمدی', 'استارتاپ رشد', 'hossein@roshd.io', '09131111111', 'lead', 'qualification', 150000000, 'سارا', 'MVP پلتفرم آموزشی');

-- افزودن چند پروژه تستی
INSERT INTO projects (name, customer_name, status, progress, start_date, end_date, budget, description, team_members) VALUES
('اپلیکیشن فروشگاهی پارس', 'شرکت فناوری پارس', 'in-progress', 65, '2024-11-10', '2025-02-20', 250000000, 'توسعه اپلیکیشن موبایل', '["شاهرام", "رضا", "سارا"]'),
('ریدیزاین وبسایت نگین', 'آژانس نگین', 'planning', 20, '2024-11-25', '2025-01-05', 180000000, 'طراحی مجدد وبسایت', '["محمد", "نیلوفر"]');

-- افزودن اعضای تیم
INSERT INTO team_members (name, role, department, email, phone, start_date, status) VALUES
('شاهرام رضایی', 'مدیر فنی', 'توسعه', 'shahram@loris.studio', '09121111111', '2021-03-20', 'active'),
('رضا احمدی', 'توسعه‌دهنده ارشد', 'توسعه', 'reza@loris.studio', '09122222222', '2021-06-05', 'active'),
('سارا کریمی', 'طراح UI/UX', 'طراحی', 'sara@loris.studio', '09123333333', '2022-04-30', 'active');
```

### 7.2 بررسی در اپلیکیشن

1. اپلیکیشن React را refresh کنید
2. به بخش **مشتریان و لیدها** بروید
3. باید داده‌های تستی را ببینید
4. ✅ اگر دیدید، Supabase با موفقیت متصل شده!

---

## 🔧 رفع مشکلات رایج

### مشکل 1: خطای CORS
```
Access to fetch at 'https://xxx.supabase.co' from origin 'http://localhost'
has been blocked by CORS policy
```

**راه حل:**
- این خطا نباید رخ دهد چون Supabase CORS را به صورت پیش‌فرض فعال کرده
- اگر رخ داد، در Settings → API → CORS بررسی کنید

### مشکل 2: خطای Authentication
```
new row violates row-level security policy
```

**راه حل:**
- RLS فعال است ولی Policy ندارید
- دوباره کد Policy ها را در مرحله 5 اجرا کنید

### مشکل 3: داده‌ها نمایش داده نمی‌شوند
```
Empty array returned
```

**بررسی:**
1. آیا داده تستی در دیتابیس هست؟ (Table Editor → customers)
2. آیا RLS Policy ها درست اجرا شدند؟
3. کنسول مرورگر را چک کنید (F12 → Console)

### مشکل 4: API Key اشتباه
```
Invalid API key
```

**راه حل:**
- دوباره از Settings → API کلیدها را کپی کنید
- مطمئن شوید `anon/public` key را کپی کرده‌اید نه `service_role`

---

## 📚 منابع آموزشی

- [مستندات رسمی Supabase](https://supabase.com/docs)
- [Supabase YouTube](https://www.youtube.com/@supabase)
- [Supabase Blog - Persian](https://supabase.com/blog)

---

## ✅ چک‌لیست نهایی

- [ ] حساب Supabase ساخته شد
- [ ] پروژه جدید ساخته شد
- [ ] API Keys کپی شدند
- [ ] جداول دیتابیس ساخته شدند
- [ ] RLS و Policy ها تنظیم شدند
- [ ] فایل `/lib/supabase.ts` ساخته شد
- [ ] کامپوننت‌ها به Supabase متصل شدند
- [ ] داده‌های تستی اضافه شدند
- [ ] اپلیکیشن تست شد و کار می‌کند

---

## 🎉 تبریک!

اگر همه مراحل را با موفقیت طی کردید، الان یک سیستم مدیریتی کامل با Backend واقعی دارید!

**سوال دارید؟** بهم بگید تا کمکتون کنم! 🚀
