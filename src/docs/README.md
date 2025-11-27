# 📚 Loris Studio OS - Documentation

مستندات کامل سیستم مدیریت لوریس استودیو

---

## 🔧 راهنماهای رفع خطا

### Database Errors

#### [DATABASE_ERROR_FIX.md](./DATABASE_ERROR_FIX.md)
رفع خطای `PGRST204` برای جدول Tasks - ستون `estimated_hours`

**خطا:**
```json
{
  "code": "PGRST204",
  "message": "Could not find the 'estimated_hours' column of 'tasks'"
}
```

**راه‌حل:**
- حذف فیلد `estimated_hours` از کد
- ایجاد Error Handler مرکزی
- بهبود Toast notifications

---

#### [MEETINGS_ERROR_FIX.md](./MEETINGS_ERROR_FIX.md)
رفع خطای `PGRST204` برای جدول Meetings - ستون `project_id`

**خطا:**
```json
{
  "code": "PGRST204",
  "message": "Could not find the 'project_id' column of 'meetings'"
}
```

**راه‌حل:**
- حذف فیلد `project_id` از MeetingModal
- به‌روزرسانی `db.meetings.getByProject`
- فیلتر در حافظه به جای query

---

## 📦 ابزارهای توسعه

### [/lib/errorHandler.ts](../lib/errorHandler.ts)

Error Handler مرکزی برای مدیریت خطاهای دیتابیس

**توابع اصلی:**

```typescript
// تفسیر خطا و دادن پیام فارسی
handleDatabaseError(error: DatabaseError): ErrorHandlerResult

// لاگ کامل خطا با context
logDatabaseError(operation: string, error: DatabaseError, context?: object)

// تشخیص schema error
isSchemaError(error: DatabaseError): boolean

// تشخیص نیاز به localStorage fallback
shouldUseLocalStorage(error: DatabaseError): boolean
```

**کدهای خطا پشتیبانی شده:**

| کد | توضیح | پیام فارسی |
|----|-------|-----------|
| `PGRST204` | Column not found | ستون مورد نظر یافت نشد |
| `PGRST205` | Table not found | جدول وجود ندارد |
| `PGRST116` | No rows | داده‌ای یافت نشد |
| `23505` | Duplicate key | رکورد تکراری است |
| `23503` | Foreign key | ارتباط با رکورد دیگری دارد |
| `23502` | Not null | فیلد الزامی خالی است |
| `42P01` | Undefined table | جدول تعریف نشده |
| `42703` | Undefined column | ستون تعریف نشده |

---

## 🗃️ ساختار Database

### Schema اصلی

#### 1. Tasks Table
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  project_id UUID REFERENCES projects(id),
  assigned_to TEXT,
  status TEXT,
  priority TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

**⚠️ توجه:** ستون `estimated_hours` در schema نیست!

#### 2. Meetings Table
```sql
CREATE TABLE meetings (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  duration INTEGER,
  location TEXT,
  attendees TEXT[],
  description TEXT,
  type TEXT,
  status TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

**⚠️ توجه:** ستون `project_id` در schema نیست!

---

## 🧪 تست‌ها

### تست کردن Error Handler

```typescript
// تست 1: Schema Error
try {
  await db.tasks.create({
    title: "Test",
    estimated_hours: 10  // ❌ ستون وجود ندارد
  });
} catch (error) {
  const handled = logDatabaseError('Create Task', error);
  console.log(handled.userMessage); // "ستون مورد نظر در دیتابیس یافت نشد"
}

// تست 2: Duplicate Error
try {
  await db.tasks.create({
    id: "existing-id",  // ❌ id تکراری
    title: "Test"
  });
} catch (error) {
  const handled = logDatabaseError('Create Task', error);
  console.log(handled.userMessage); // "این رکورد قبلاً ثبت شده است"
}
```

### تست کردن Toast Notifications

```typescript
// موفق ✅
toast.success('تسک ایجاد شد!', 'تسک جدید با موفقیت اضافه شد');

// ناموفق ❌
toast.error('خطا در ذخیره!', 'ستون مورد نظر در دیتابیس یافت نشد');
```

---

## 📋 Checklist برای اضافه کردن Modal جدید

قبل از ایجاد Modal جدید برای save کردن داده، این موارد رو چک کنید:

- [ ] Schema دیتابیس رو بررسی کردید؟
- [ ] تمام ستون‌های form با schema match می‌کنند؟
- [ ] error handler رو import کردید؟
- [ ] از `logDatabaseError` استفاده می‌کنید؟
- [ ] Toast messages واضح و فارسی هستند؟
- [ ] Console logging کامل دارید؟
- [ ] localStorage fallback دارید (در صورت نیاز)?

### مثال Template

```typescript
import { logDatabaseError } from '../lib/errorHandler';
import { useToast } from '../contexts/ToastContext';

function MyModal() {
  const toast = useToast();
  
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        // ✅ فقط فیلدهایی که در schema هستند
        field1: formData.field1,
        field2: formData.field2,
      };

      if (editing) {
        const { error } = await db.myTable.update(id, data);
        if (error) throw error;
        toast.success('ویرایش شد!', 'تغییرات ذخیره شد');
      } else {
        const { error } = await db.myTable.create(data);
        if (error) throw error;
        toast.success('ایجاد شد!', 'رکورد جدید اضافه شد');
      }
      
      onSuccess();
    } catch (error: any) {
      const handled = logDatabaseError(
        editing ? 'Update Record' : 'Create Record',
        error,
        { data }
      );
      
      toast.error('خطا در ذخیره!', handled.userMessage);
    } finally {
      setLoading(false);
    }
  }
  
  // ... rest of component
}
```

---

## 🎯 Best Practices

### 1. Error Handling

✅ **درست:**
```typescript
catch (error: any) {
  const handled = logDatabaseError('Operation Name', error, context);
  toast.error('عنوان خطا', handled.userMessage);
}
```

❌ **غلط:**
```typescript
catch (error: any) {
  console.error('Error:', error);
  toast.error('خطا', error.message);
}
```

### 2. Toast Messages

✅ **درست:**
```typescript
toast.success('عملیات موفق!', 'جزئیات عملیات');
toast.error('خطا رخ داد!', 'توضیحات کامل خطا');
```

❌ **غلط:**
```typescript
toast.success('Success');
toast.error('Error', JSON.stringify(error));
```

### 3. Console Logging

✅ **درست:**
```typescript
console.log('✅ Task created:', { id, title });
console.error('❌ Error:', { operation, code, message });
```

❌ **غلط:**
```typescript
console.log('Task created');
console.error('Error');
```

### 4. Schema Validation

✅ **درست:**
```typescript
// قبل از save، بررسی کن schema چی داره
const taskData = {
  title: formData.title,      // ✅ در schema هست
  description: formData.desc,  // ✅ در schema هست
  status: formData.status,     // ✅ در schema هست
  // estimated_hours حذف شد چون در schema نیست
};
```

❌ **غلط:**
```typescript
// همه چیز رو می‌فرستیم، ببینیم چی پیش میاد!
const taskData = { ...formData };
```

---

## 🔄 Migration Guide

اگر می‌خواهید ستون جدید به جدول اضافه کنید:

### گام 1: Schema Update
```sql
ALTER TABLE tasks 
ADD COLUMN estimated_hours NUMERIC;
```

### گام 2: Code Update
```typescript
// در Modal:
const taskData = {
  // ... سایر فیلدها
  estimated_hours: formData.estimated_hours 
    ? parseFloat(formData.estimated_hours) 
    : null,
};
```

### گام 3: UI Update
```tsx
<input
  type="number"
  value={formData.estimated_hours}
  onChange={(e) => setFormData({ ...formData, estimated_hours: e.target.value })}
  placeholder="ساعات تخمینی"
/>
```

### گام 4: Test
```typescript
// تست ایجاد با ستون جدید
const task = await db.tasks.create({
  title: "Test",
  estimated_hours: 10
});

console.log('✅ Task created with estimated_hours:', task);
```

---

## 📞 پشتیبانی

اگر با خطای جدیدی مواجه شدید:

1. **Console را بررسی کنید** - خطا چی می‌گه؟
2. **Error code را شناسایی کنید** - PGRST204? 23505?
3. **Schema را چک کنید** - ستون واقعاً وجود داره؟
4. **Error handler رو امتحان کنید** - `logDatabaseError` چی می‌گه؟
5. **مستندات رو بخونید** - شاید قبلاً رفع شده باشه!

---

## 📊 آمار خطاهای رفع شده

| تاریخ | خطا | جدول | ستون | وضعیت |
|------|-----|------|------|-------|
| 2024-11-27 | PGRST204 | tasks | estimated_hours | ✅ رفع شد |
| 2024-11-27 | PGRST204 | meetings | project_id | ✅ رفع شد |

---

## ✨ تغییرات اخیر

### نسخه 2.1.1 (2024-11-27)
- ✅ رفع خطای PGRST204 برای meetings
- ✅ به‌روزرسانی `db.meetings.getByProject`
- ✅ بهبود error handling در MeetingModal

### نسخه 2.1.0 (2024-11-27)
- ✅ رفع خطای PGRST204 برای tasks
- ✅ ایجاد error handler مرکزی
- ✅ پشتیبانی از 10+ error code
- ✅ Toast notifications بهتر

---

**آخرین به‌روزرسانی:** 2024-11-27  
**نگهدارنده:** Loris Studio Development Team  
**نسخه:** 2.1.1
