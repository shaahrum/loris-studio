# راهنمای استفاده از Supabase در Loris Studio OS

## 📘 Supabase چیست؟

Supabase یک پلتفرم Backend-as-a-Service (BaaS) متن‌باز است که شامل:
- دیتابیس PostgreSQL
- احراز هویت (Authentication)
- Storage برای فایل‌ها
- Real-time subscriptions
- API های خودکار

---

## 🚀 راه‌اندازی اولیه

### مرحله 1: ساخت پروژه Supabase

1. به [supabase.com](https://supabase.com) بروید
2. "Start your project" را کلیک کنید
3. یک Organization و Project جدید بسازید
4. نام پروژه: `loris-studio-os`
5. رمز عبور دیتابیس قوی انتخاب کنید
6. منطقه نزدیک به خود را انتخاب کنید (مثلاً Frankfurt)

### مرحله 2: دریافت API Keys

در داشبورد Supabase:
1. به **Settings** → **API** بروید
2. دو کلید مهم را کپی کنید:
   - `Project URL`: آدرس API شما
   - `anon/public key`: کلید عمومی برای دسترسی از فرانت‌اند

---

## 📦 نصب در پروژه

کتابخانه Supabase از قبل در Figma Make موجود است. فقط کافی است import کنید:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'YOUR_SUPABASE_URL'
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseKey)
```

---

## 🗄️ ساختار دیتابیس پیشنهادی

### جداول اصلی:

#### 1. customers (مشتریان)
```sql
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  status TEXT CHECK (status IN ('active', 'inactive', 'lead')),
  stage TEXT CHECK (stage IN ('qualification', 'proposal', 'negotiation', 'closed')),
  value DECIMAL,
  assigned_to TEXT,
  brief TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 2. projects (پروژه‌ها)
```sql
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id),
  status TEXT CHECK (status IN ('planning', 'in-progress', 'review', 'completed', 'on-hold')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  start_date DATE,
  end_date DATE,
  budget DECIMAL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 3. team_members (اعضای تیم)
```sql
CREATE TABLE team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  start_date DATE,
  status TEXT CHECK (status IN ('active', 'on-leave', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 4. tasks (تسک‌ها)
```sql
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  project_id UUID REFERENCES projects(id),
  assigned_to UUID REFERENCES team_members(id),
  status TEXT CHECK (status IN ('todo', 'in-progress', 'review', 'done')),
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 5. meetings (جلسات)
```sql
CREATE TABLE meetings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER, -- minutes
  location TEXT,
  type TEXT CHECK (type IN ('internal', 'client', 'planning')),
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 6. contracts (قراردادها)
```sql
CREATE TABLE contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id),
  amount DECIMAL NOT NULL,
  status TEXT CHECK (status IN ('draft', 'sent', 'signed', 'expired')),
  start_date DATE,
  end_date DATE,
  payment_terms TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 7. payments (پرداخت‌ها)
```sql
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID REFERENCES contracts(id),
  amount DECIMAL NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT CHECK (status IN ('pending', 'paid', 'overdue')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🔐 تنظیمات امنیتی (Row Level Security)

برای امنیت دیتابیس، RLS را فعال کنید:

```sql
-- فعال‌سازی RLS
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Policy برای خواندن (همه کاربران احراز هویت شده)
CREATE POLICY "Allow authenticated users to read customers"
  ON customers FOR SELECT
  TO authenticated
  USING (true);

-- Policy برای ایجاد (فقط کاربران احراز هویت شده)
CREATE POLICY "Allow authenticated users to insert customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy برای آپدیت
CREATE POLICY "Allow authenticated users to update customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (true);
```

---

## 💻 نحوه استفاده در React

### 1. ایجاد فایل Supabase Client

```typescript
// /lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_URL'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### 2. خواندن داده‌ها (Read)

```typescript
// خواندن همه مشتریان
const { data: customers, error } = await supabase
  .from('customers')
  .select('*')
  .order('created_at', { ascending: false })

// خواندن با فیلتر
const { data: activeCustomers } = await supabase
  .from('customers')
  .select('*')
  .eq('status', 'active')

// خواندن با Join
const { data: projects } = await supabase
  .from('projects')
  .select(`
    *,
    customer:customers(name, company)
  `)
```

### 3. ایجاد داده (Create)

```typescript
const { data, error } = await supabase
  .from('customers')
  .insert({
    name: 'علی احمدی',
    company: 'شرکت نمونه',
    email: 'ali@example.com',
    phone: '09121234567',
    status: 'lead',
    stage: 'qualification'
  })
  .select()
```

### 4. آپدیت داده (Update)

```typescript
const { error } = await supabase
  .from('customers')
  .update({ stage: 'negotiation' })
  .eq('id', customerId)
```

### 5. حذف داده (Delete)

```typescript
const { error } = await supabase
  .from('customers')
  .delete()
  .eq('id', customerId)
```

---

## 🔄 Real-time Subscriptions

برای دریافت تغییرات لحظه‌ای:

```typescript
// Subscribe به تغییرات جدول customers
const subscription = supabase
  .channel('customers-changes')
  .on(
    'postgres_changes',
    { 
      event: '*', 
      schema: 'public', 
      table: 'customers' 
    },
    (payload) => {
      console.log('Change received!', payload)
      // آپدیت state رو انجام بده
    }
  )
  .subscribe()

// Cleanup
return () => {
  subscription.unsubscribe()
}
```

---

## 🎯 مثال کامل: کامپوننت با Supabase

```typescript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Customer } from '../types'

export function CRMList() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCustomers()
  }, [])

  async function loadCustomers() {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setCustomers(data || [])
    } catch (error) {
      console.error('Error loading customers:', error)
    } finally {
      setLoading(false)
    }
  }

  async function addCustomer(customerData: Partial<Customer>) {
    try {
      const { error } = await supabase
        .from('customers')
        .insert(customerData)

      if (error) throw error
      
      // رفرش لیست
      await loadCustomers()
    } catch (error) {
      console.error('Error adding customer:', error)
    }
  }

  if (loading) return <div>در حال بارگذاری...</div>

  return (
    <div>
      {/* UI شما */}
    </div>
  )
}
```

---

## 🔑 Authentication (احراز هویت)

### ساخت سیستم لاگین:

```typescript
// ثبت‌نام
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123'
})

// ورود
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
})

// دریافت کاربر فعلی
const { data: { user } } = await supabase.auth.getUser()

// خروج
await supabase.auth.signOut()
```

---

## 📊 Storage برای فایل‌ها

```typescript
// آپلود فایل
const file = event.target.files[0]
const { data, error } = await supabase.storage
  .from('project-files')
  .upload(`${projectId}/${file.name}`, file)

// دریافت URL فایل
const { data: { publicUrl } } = supabase.storage
  .from('project-files')
  .getPublicUrl(`${projectId}/${file.name}`)
```

---

## ⚡ نکات مهم

1. **همیشه از environment variables استفاده کنید** برای کلیدهای API
2. **RLS را فعال کنید** برای امنیت
3. **از TypeScript استفاده کنید** برای Type Safety
4. **Error handling** را فراموش نکنید
5. **Loading states** برای UX بهتر اضافه کنید

---

## 🎓 منابع بیشتر

- [مستندات Supabase](https://supabase.com/docs)
- [Supabase Auth Helpers](https://supabase.com/docs/guides/auth/auth-helpers)
- [Real-time Guide](https://supabase.com/docs/guides/realtime)
- [Storage Guide](https://supabase.com/docs/guides/storage)

---

**سوال دارید؟** در کانال‌های پشتیبانی Supabase بپرسید یا به من بگویید تا کمکتون کنم! 🚀
