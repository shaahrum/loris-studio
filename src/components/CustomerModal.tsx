import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  customer?: any; // اگه customer داشته باشیم، حالت Edit است
}

export function CustomerModal({ isOpen, onClose, onSuccess, customer }: CustomerModalProps) {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    status: 'lead',
    stage: 'qualification',
    value: '',
    assigned_to: '',
    brief: '',
    notes: '',
    source: '',
    country: 'ایران',
    city: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // پر کردن فرم برای حالت Edit
  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || '',
        company: customer.company || '',
        email: customer.email || '',
        phone: customer.phone || '',
        status: customer.status || 'lead',
        stage: customer.stage || 'qualification',
        value: customer.value ? customer.value.toString() : '',
        assigned_to: customer.assignedTo || customer.assigned_to || '',
        brief: customer.brief || '',
        notes: customer.notes || '',
        source: customer.source || '',
        country: customer.country || 'ایران',
        city: customer.city || '',
        address: customer.address || ''
      });
    } else {
      // ریست فرم برای حالت Add
      setFormData({
        name: '',
        company: '',
        email: '',
        phone: '',
        status: 'lead',
        stage: 'qualification',
        value: '',
        assigned_to: '',
        brief: '',
        notes: '',
        source: '',
        country: 'ایران',
        city: '',
        address: ''
      });
    }
    setErrors({});
  }, [customer, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'نام الزامی است';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'ایمیل الزامی است';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'ایمیل معتبر نیست';
    }

    if (formData.phone && !/^09\d{9}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'شماره موبایل معتبر نیست (مثال: 09121234567)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const dataToSubmit = {
        name: formData.name.trim(),
        company: formData.company.trim() || null,
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        stage: formData.stage,
        source: formData.source || null,
        country: formData.country || 'ایران',
        city: formData.city || null,
        address: formData.address || null,
        notes: formData.notes || null,
        // فیلدهای اختیاری - فقط اگه جدول ستون داشته باشه ذخیره میشن
        ...(formData.status && { status: formData.status }),
        ...(formData.value && { value: parseFloat(formData.value) }),
        ...(formData.assigned_to && { assigned_to: formData.assigned_to }),
        ...(formData.brief && { brief: formData.brief })
      };

      if (customer) {
        // حالت Edit
        const { error } = await db.customers.update(customer.id, dataToSubmit);
        if (error) throw error;
        toast.success('مشتری با موفقیت ویرایش شد');
      } else {
        // حالت Add
        const { error } = await db.customers.create(dataToSubmit);
        if (error) throw error;
        toast.success('مشتری با موفقیت اضافه شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving customer:', error);
      
      // چک کردن خطای missing column
      if (error.message && (error.message.includes('could not find') || error.message.includes('column'))) {
        toast.error(
          'خطای ساختار جدول!',
          'برخی ستون‌ها در جدول customers وجود ندارند. فایل CUSTOMERS_MIGRATION.sql رو در Supabase اجرا کن.'
        );
      } else if (error.message && error.message.includes('row-level security')) {
        toast.error(
          'خطای دسترسی!',
          'جدول customers دارای Row Level Security است. برو به Supabase Dashboard → Table Editor → customers و RLS رو غیرفعال کن.'
        );
      } else if (error.code === '23505') {
        toast.error('خطا!', 'این ایمیل قبلاً ثبت شده است');
      } else {
        toast.error('خطا در ذخیره!', error.message || 'خطای ناشناخته');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card-elevated w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] p-6 flex items-center justify-between">
          <h3>{customer ? 'ویرایش مشتری' : 'افزودن مشتری جدید'}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* نام و شرکت */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                نام <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                placeholder="نام کامل"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm mb-2">شرکت</label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="input-field"
                placeholder="نام شرکت"
              />
            </div>
          </div>

          {/* ایمیل و تلفن */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                ایمیل <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                placeholder="email@example.com"
                dir="ltr"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm mb-2">تلفن</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                placeholder="09121234567"
                dir="ltr"
              />
              {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
            </div>
          </div>

          {/* وضعیت و مرحله */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">وضعیت</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="lead">لید</option>
                <option value="active">فعال</option>
                <option value="inactive">غیرفعال</option>
                <option value="follow-up">پیگیری</option>
                <option value="reminder">یادآوری</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">مرحله</label>
              <select
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                className="input-field"
              >
                <option value="qualification">احراز صلاحیت</option>
                <option value="proposal">پیشنهاد</option>
                <option value="negotiation">مذاکره</option>
                <option value="closed">بسته شده</option>
              </select>
            </div>
          </div>

          {/* ارزش و مسئول */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">ارزش (ریال)</label>
              <input
                type="number"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                className="input-field"
                placeholder="250000000"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">مسئول</label>
              <input
                type="text"
                value={formData.assigned_to}
                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                className="input-field"
                placeholder="نام مسئول"
              />
            </div>
          </div>

          {/* خلاصه */}
          <div>
            <label className="block text-sm mb-2">خلاصه پروژه</label>
            <textarea
              value={formData.brief}
              onChange={(e) => setFormData({ ...formData, brief: e.target.value })}
              className="input-field min-h-[80px]"
              placeholder="توضیح مختصر درباره پروژه یا نیاز مشتری..."
            />
          </div>

          {/* یادداشت‌ها */}
          <div>
            <label className="block text-sm mb-2">یادداشت‌ها</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input-field min-h-[80px]"
              placeholder="یادداشت‌های داخلی..."
            />
          </div>

          {/* دکمه‌ها */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? 'در حال ذخیره...' : customer ? 'ذخیره تغییرات' : 'افزودن مشتری'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline"
              disabled={loading}
            >
              لغو
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}