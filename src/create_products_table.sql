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
