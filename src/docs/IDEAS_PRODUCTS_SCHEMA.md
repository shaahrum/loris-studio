# 💡 Schema جداول ایده‌ها و محصولات

برای اینکه سیستم مدیریت ایده‌ها، محصولات و برنامه‌های آینده کار کنه، باید جداول زیر رو در Supabase ایجاد کنی.

## 1️⃣ جدول ideas (بانک ایده‌ها)

```sql
-- ساخت جدول ایده‌ها
CREATE TABLE IF NOT EXISTS ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  submitter TEXT,
  category TEXT,
  priority INTEGER DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
  status TEXT CHECK (status IN ('new', 'in-progress', 'approved', 'implemented', 'rejected')) DEFAULT 'new',
  tags TEXT,
  estimated_effort TEXT CHECK (estimated_effort IN ('low', 'medium', 'high', 'very-high')),
  potential_value TEXT CHECK (potential_value IN ('low', 'medium', 'high', 'very-high')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایجاد Index
CREATE INDEX IF NOT EXISTS idx_ideas_status ON ideas(status);
CREATE INDEX IF NOT EXISTS idx_ideas_priority ON ideas(priority DESC);
CREATE INDEX IF NOT EXISTS idx_ideas_category ON ideas(category);
CREATE INDEX IF NOT EXISTS idx_ideas_created_at ON ideas(created_at DESC);

-- فعال‌سازی RLS
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی
CREATE POLICY "Enable all access for authenticated users" ON ideas
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger برای آپدیت updated_at
CREATE TRIGGER update_ideas_updated_at
  BEFORE UPDATE ON ideas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### فیلدهای ideas

| فیلد | نوع | توضیحات |
|------|-----|---------|
| `id` | UUID | شناسه یونیک |
| `title` | TEXT | عنوان ایده |
| `description` | TEXT | شرح کامل ایده |
| `submitter` | TEXT | پیشنهاددهنده |
| `category` | TEXT | دسته‌بندی (product, feature, improvement, marketing, process, other) |
| `priority` | INTEGER | اولویت (۱ تا ۵) |
| `status` | TEXT | وضعیت: new, in-progress, approved, implemented, rejected |
| `tags` | TEXT | تگ‌ها (جدا شده با کاما) |
| `estimated_effort` | TEXT | تلاش تخمینی: low, medium, high, very-high |
| `potential_value` | TEXT | ارزش بالقوه: low, medium, high, very-high |
| `notes` | TEXT | یادداشت اضافی |

---

## 2️⃣ جدول products (محصولات و خدمات)

```sql
-- ساخت جدول محصولات
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  price BIGINT DEFAULT 0,
  status TEXT CHECK (status IN ('active', 'inactive', 'development', 'coming-soon', 'deprecated')) DEFAULT 'active',
  features TEXT[],
  tech_stack TEXT,
  image_url TEXT,
  launch_date DATE,
  target_market TEXT,
  revenue_model TEXT CHECK (revenue_model IN ('subscription', 'one-time', 'freemium', 'commission', 'ads')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایجاد Index
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_launch_date ON products(launch_date DESC);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

-- فعال‌سازی RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی
CREATE POLICY "Enable all access for authenticated users" ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger برای آپدیت updated_at
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### فیلدهای products

| فیلد | نوع | توضیحات |
|------|-----|---------|
| `id` | UUID | شناسه یونیک |
| `name` | TEXT | نام محصول |
| `description` | TEXT | شرح کامل محصول |
| `category` | TEXT | دسته‌بندی (saas, mobile-app, web-app, api, service, other) |
| `price` | BIGINT | قیمت (تومان) |
| `status` | TEXT | وضعیت: active, inactive, development, coming-soon, deprecated |
| `features` | TEXT[] | آرایه ویژگی‌ها |
| `tech_stack` | TEXT | تکنولوژی‌های استفاده شده |
| `image_url` | TEXT | آدرس تصویر محصول |
| `launch_date` | DATE | تاریخ راه‌اندازی |
| `target_market` | TEXT | بازار هدف |
| `revenue_model` | TEXT | مدل درآمدی |
| `notes` | TEXT | یادداشت اضافی |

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

### ایده‌های پراولویت
```sql
SELECT *
FROM ideas
WHERE status IN ('new', 'approved')
  AND priority >= 4
ORDER BY priority DESC, created_at DESC;
```

### ایده‌های high-value با تلاش کم
```sql
SELECT *
FROM ideas
WHERE potential_value IN ('high', 'very-high')
  AND estimated_effort IN ('low', 'medium')
  AND status NOT IN ('implemented', 'rejected')
ORDER BY priority DESC;
```

### محصولات فعال
```sql
SELECT *
FROM products
WHERE status = 'active'
ORDER BY launch_date DESC;
```

### محصولات در حال توسعه
```sql
SELECT 
  name,
  category,
  status,
  launch_date,
  tech_stack
FROM products
WHERE status IN ('development', 'coming-soon')
ORDER BY launch_date ASC;
```

### آمار ایده‌ها بر اساس وضعیت
```sql
SELECT 
  status,
  COUNT(*) as count,
  ROUND(AVG(priority), 2) as avg_priority
FROM ideas
GROUP BY status
ORDER BY count DESC;
```

### آمار محصولات بر اساس مدل درآمدی
```sql
SELECT 
  revenue_model,
  COUNT(*) as count,
  SUM(price) as total_potential_revenue
FROM products
WHERE status = 'active'
GROUP BY revenue_model
ORDER BY total_potential_revenue DESC;
```

---

## 💼 سناریوهای کاربردی

### 1. مدیریت چرخه حیات ایده

```sql
-- ایده جدید → در حال بررسی → تأیید شده → اجرا شده
UPDATE ideas 
SET status = 'in-progress' 
WHERE id = 'idea-uuid';

UPDATE ideas 
SET status = 'approved' 
WHERE id = 'idea-uuid';

UPDATE ideas 
SET status = 'implemented' 
WHERE id = 'idea-uuid';
```

### 2. Roadmap محصولات

```sql
-- محصولات آینده به ترتیب launch_date
SELECT 
  name,
  status,
  launch_date,
  EXTRACT(MONTH FROM launch_date) as launch_month,
  EXTRACT(YEAR FROM launch_date) as launch_year
FROM products
WHERE launch_date >= CURRENT_DATE
ORDER BY launch_date ASC;
```

### 3. تحلیل پرتفولیو محصولات

```sql
SELECT 
  category,
  status,
  COUNT(*) as count,
  AVG(price) as avg_price
FROM products
GROUP BY category, status
ORDER BY category, count DESC;
```

---

## 🎯 نکات مهم

1. **Priority در Ideas**: عدد ۱ کم‌ترین و ۵ بالاترین اولویت است

2. **Features در Products**: از نوع TEXT[] (آرایه) است، در کد JS به صورت `['feature1', 'feature2']` ذخیره می‌شه

3. **Status Flow**:
   - Ideas: new → in-progress → approved → implemented
   - Products: development → coming-soon → active → deprecated

4. **Estimated Effort**: 
   - low: ۱-۲ هفته
   - medium: ۱-۲ ماه
   - high: ۲-۶ ماه
   - very-high: +۶ ماه

5. **Revenue Models**:
   - subscription: اشتراک ماهانه/سالانه
   - one-time: یک‌بار خرید
   - freemium: نسخه رایگان + پرمیوم
   - commission: کمیسیون از تراکنش‌ها
   - ads: درآمد تبلیغاتی

---

## 🔗 ارتباط با جداول دیگر

### تبدیل ایده به پروژه
```sql
-- وقتی ایده تأیید شد، می‌تونی یه پروژه ازش بسازی
INSERT INTO projects (name, description, status)
SELECT title, description, 'planning'
FROM ideas
WHERE id = 'idea-uuid' AND status = 'approved';
```

### اضافه کردن محصول به قرارداد
```sql
-- قرارداد برای فروش محصول
UPDATE contracts
SET description = description || ' - محصول: ' || (SELECT name FROM products WHERE id = 'product-uuid')
WHERE id = 'contract-uuid';
```
