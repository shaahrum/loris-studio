# 💾 سیستم Dual Storage برای Payments

## 🎯 چه مشکلی حل شد؟

جدول `payments` در Supabase شما ساختار قدیمی‌تری داره و این فیلدها رو نداره:
- ❌ `project_id`
- ❌ `invoice_number`
- ❌ `receipt_url`
- ❌ `payment_method`
- ❌ `description`
- ❌ `payment_date`

اما `PaymentModal` به این فیلدها نیاز داره!

---

## ✅ راه حل: Dual Storage

یه سیستم **Dual Storage** پیاده‌سازی شد که:

### 🗄️ در Supabase ذخیره می‌شه:
```javascript
{
  id: "uuid",
  amount: 10000000,
  due_date: "2024-01-15",
  status: "pending",
  contract_id: "uuid",  // اگه وجود داشته باشه
  created_at: "timestamp"
}
```

### 💾 در localStorage ذخیره می‌شه:
```javascript
{
  "payment-id-123": {
    project_id: "uuid",
    invoice_number: "INV-1403-001",
    receipt_url: "data:image/png;base64,...",
    payment_method: "bank_transfer",
    description: "پرداخت پروژه وب‌سایت",
    payment_date: "2024-01-15"
  }
}
```

### 🔄 هنگام خواندن:
داده‌ها از Supabase و localStorage **ترکیب** می‌شن و یک شیء کامل برمی‌گردونن:

```javascript
{
  id: "uuid",
  amount: 10000000,
  due_date: "2024-01-15",
  status: "pending",
  // + داده‌های localStorage:
  project_id: "uuid",
  invoice_number: "INV-1403-001",
  receipt_url: "data:image/png;base64,...",
  payment_method: "bank_transfer",
  description: "پرداخت پروژه وب‌سایت",
  payment_date: "2024-01-15"
}
```

---

## 🚀 مزایا

✅ **کار می‌کنه بدون تغییر دیتابیس** - هیچ SQL اجباری نیست  
✅ **سریع** - نیاز به migration نداره  
✅ **ایمن** - داده‌های اصلی در Supabase هستن  
✅ **فیچرهای کامل** - همه قابلیت‌ها مثل آپلود فیش کار می‌کنن  

---

## ⚠️ محدودیت‌ها

❌ **فقط در یک دستگاه** - localStorage بین دستگاه‌ها sync نمیشه  
❌ **قابل جستجو نیست** - نمی‌تونی توی Supabase روی `invoice_number` فیلتر بزنی  
❌ **پاک شدن cache** - اگه کاربر cache مرورگر رو پاک کنه، داده‌ها می‌رن  

---

## 🎯 راه حل دائمی (پیشنهادی)

برای حل کامل، فایل `/ADD_PAYMENT_FIELDS.sql` رو در Supabase اجرا کن:

### مراحل:
1. 🌐 به Supabase Dashboard برو: https://supabase.com/dashboard
2. 📂 پروژه‌ات رو باز کن
3. 💻 SQL Editor رو باز کن
4. 📋 محتویات `/ADD_PAYMENT_FIELDS.sql` رو کپی کن
5. ▶️ Run کن

### نتیجه:
بعد از اجرا، **همه داده‌ها در Supabase** ذخیره می‌شن و:
- ✅ بین دستگاه‌ها sync میشه
- ✅ می‌تونی جستجو و فیلتر کنی
- ✅ امنیت بیشتر
- ✅ backup خودکار

---

## 🔍 چطور کار می‌کنه؟

### ذخیره‌سازی (PaymentModal):
```javascript
// فقط فیلدهای اصلی به Supabase میره
const baseData = {
  amount: 10000000,
  due_date: "2024-01-15",
  status: "pending"
};
await db.payments.create(baseData);

// فیلدهای اضافی در localStorage ذخیره میشه
localStorage.setItem('loris_payments_extended', JSON.stringify({
  [paymentId]: fullData
}));
```

### خواندن (lib/supabase.ts):
```javascript
// خواندن از Supabase
const { data } = await supabase.from('payments').select('*');

// ترکیب با localStorage
const merged = mergePaymentsWithLocalStorage(data);
```

---

## 📝 نکات مهم

1. **داده‌های اصلی** همیشه در Supabase ذخیره میشه (amount, status, due_date)
2. **فیلدهای اضافی** فقط در localStorage هستن تا SQL اجرا نشده
3. **بعد از اجرای SQL**، سیستم خودکار تشخیص میده و همه چیز رو در Supabase ذخیره می‌کنه
4. **localStorage به عنوان fallback** عمل می‌کنه

---

## 🎨 تجربه کاربری

از نظر کاربر، **هیچ فرقی** نمی‌کنه! همه چیز مثل قبل کار می‌کنه:
- ✅ می‌تونه فیش آپلود کنه
- ✅ شماره فاکتور بزنه
- ✅ روش پرداخت انتخاب کنه
- ✅ همه چیز نمایش داده میشه

فقط توی console یه پیام info میبینه که بگه فیلدهای اضافی در localStorage ذخیره شدن.

---

**پیشنهاد نهایی:** برای استفاده بهینه و دائمی، حتماً SQL رو اجرا کن! 🚀
