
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

-- ایجاد Index برای سرعت بیشتر
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
