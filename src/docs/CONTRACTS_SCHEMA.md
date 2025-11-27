# 📋 Schema جدول Contracts

برای اینکه سیستم قراردادها کار کنه، باید جدول `contracts` رو در Supabase ایجاد کنی.

## ساخت جدول

در Supabase Dashboard، به SQL Editor برو و این کوئری رو اجرا کن:

```sql
-- ساخت جدول قراردادها
CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  title TEXT NOT NULL,
  amount BIGINT DEFAULT 0,
  start_date DATE,
  end_date DATE,
  status TEXT CHECK (status IN ('draft', 'sent', 'signed', 'expired')) DEFAULT 'draft',
  description TEXT,
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ایجاد Index برای بهبود Performance
CREATE INDEX IF NOT EXISTS idx_contracts_customer_id ON contracts(customer_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contracts_created_at ON contracts(created_at DESC);

-- فعال‌سازی RLS (Row Level Security)
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Policy برای دسترسی عمومی (برای تست - در محیط واقعی باید محدودتر باشه)
CREATE POLICY "Enable all access for authenticated users" ON contracts
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger برای آپدیت خودکار updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## ساخت Storage Bucket

برای ذخیره فایل‌های قرارداد (PDF و Word)، یک Storage Bucket هم نیاز داریم:

### گزینه ۱: ساخت دستی از Dashboard

1. به بخش **Storage** در Supabase Dashboard برو
2. روی **New Bucket** کلیک کن
3. نام bucket رو `loris-contracts` بذار
4. گزینه **Public bucket** رو فعال کن
5. **File size limit** رو روی `10 MB` تنظیم کن
6. در بخش **Allowed MIME types** این موارد رو اضافه کن:
   - `application/pdf`
   - `application/msword`
   - `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

### گزینه ۲: ساخت خودکار با SQL

```sql
-- نکته: Bucket creation از طریق SQL ممکن نیست
-- باید از Dashboard یا از کد JavaScript استفاده کنی
```

کد JavaScript برای ساخت خودکار bucket در فایل `/lib/storage.ts` آماده شده و به صورت خودکار موقع اولین آپلود اجرا میشه.

## توضیحات فیلدها

| فیلد | نوع | توضیحات |
|------|-----|---------|
| `id` | UUID | شناسه یونیک قرارداد |
| `customer_id` | UUID | ارجاع به جدول customers (اختیاری) |
| `customer_name` | TEXT | نام مشتری |
| `title` | TEXT | عنوان قرارداد |
| `amount` | BIGINT | مبلغ قرارداد (به تومان) |
| `start_date` | DATE | تاریخ شروع قرارداد |
| `end_date` | DATE | تاریخ پایان قرارداد |
| `status` | TEXT | وضعیت: draft, sent, signed, expired |
| `description` | TEXT | توضیحات و شرایط قرارداد |
| `file_url` | TEXT | آدرس فایل قرارداد (PDF یا Word) |
| `created_at` | TIMESTAMPTZ | تاریخ ایجاد |
| `updated_at` | TIMESTAMPTZ | تاریخ آخرین ویرایش |

## نکات امنیتی

⚠️ **هشدار**: Policy فعلی برای همه کاربران authenticated دسترسی کامل میده. در محیط Production باید Policy های محدودتری تعریف کنی که فقط کاربران مجاز بتونن قراردادها رو ببینن و ویرایش کنن.

مثال Policy محدودتر:

```sql
-- فقط کاربران با نقش admin
CREATE POLICY "Admins can do everything" ON contracts
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');
```
