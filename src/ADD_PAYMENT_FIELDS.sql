-- ==========================================
-- 🔧 اضافه کردن فیلدهای جدید به جدول payments
-- ==========================================
-- این اسکریپت فیلدهای مورد نیاز برای PaymentModal رو به جدول payments اضافه می‌کنه

-- ✅ اضافه کردن ستون project_id (برای ارتباط با پروژه‌ها)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE SET NULL;

-- ✅ اضافه کردن ستون invoice_number (شماره فاکتور)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS invoice_number TEXT;

-- ✅ اضافه کردن ستون receipt_url (آدرس فیش پرداخت)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS receipt_url TEXT;

-- ✅ اضافه کردن ستون payment_method (روش پرداخت)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS payment_method TEXT;

-- ✅ اضافه کردن ستون description (توضیحات)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS description TEXT;

-- ✅ اضافه کردن ستون payment_date (تاریخ پرداخت - در کنار due_date)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS payment_date DATE;

-- ✅ اضافه کردن ستون customer_id (اگه نداری)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers(id) ON DELETE SET NULL;

-- ✅ اضافه کردن ستون updated_at (اگه نداری)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- ✅ اضافه کردن ایندکس برای جستجوی سریع‌تر
CREATE INDEX IF NOT EXISTS idx_payments_project_id ON payments(project_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer_id ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_number ON payments(invoice_number);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);

-- 📝 نکته: بعد از اجرای این اسکریپت، جدول payments این ستون‌ها رو داره:
-- ✓ id
-- ✓ contract_id
-- ✓ customer_id  
-- ✓ project_id (جدید)
-- ✓ amount
-- ✓ due_date
-- ✓ payment_date (جدید)
-- ✓ paid_date
-- ✓ status
-- ✓ description
-- ✓ payment_method
-- ✓ invoice_number (جدید)
-- ✓ receipt_url
-- ✓ created_at
-- ✓ updated_at
