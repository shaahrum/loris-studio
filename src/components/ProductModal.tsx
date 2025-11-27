import { useState, useEffect } from 'react';
import { X, Package, FileText, DollarSign, Loader2, Image as ImageIcon, Tag, Upload } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { unsplash_tool } from '../tools/unsplash';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: any;
}

export function ProductModal({ isOpen, onClose, onSuccess, product }: ProductModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    status: 'active',
    features: '',
    tech_stack: '',
    image_url: '',
    launch_date: '',
    target_market: '',
    revenue_model: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (product) {
        setFormData({
          name: product.name || '',
          description: product.description || '',
          category: product.category || '',
          price: product.price?.toString() || '',
          status: product.status || 'active',
          features: Array.isArray(product.features) ? product.features.join(', ') : (product.features || ''),
          tech_stack: product.tech_stack || '',
          image_url: product.image_url || '',
          launch_date: product.launch_date || '',
          target_market: product.target_market || '',
          revenue_model: product.revenue_model || '',
          notes: product.notes || '',
        });
      } else {
        setFormData({
          name: '',
          description: '',
          category: '',
          price: '',
          status: 'active',
          features: '',
          tech_stack: '',
          image_url: '',
          launch_date: '',
          target_market: '',
          revenue_model: '',
          notes: '',
        });
      }
    }
  }, [isOpen, product]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const featuresArray = formData.features
        ? formData.features.split(',').map(f => f.trim()).filter(f => f)
        : [];

      const productData: any = {
        name: formData.name,
        description: formData.description,
        category: formData.category || null,
        price: formData.price ? parseInt(formData.price) : null,
        status: formData.status,
        features: featuresArray,
        tech_stack: formData.tech_stack || null,
        image_url: formData.image_url || null,
        launch_date: formData.launch_date || null,
        target_market: formData.target_market || null,
        revenue_model: formData.revenue_model || null,
        notes: formData.notes || null,
      };

      if (product) {
        const { error } = await db.products.update(product.id, productData);
        if (error) throw error;
        toast.success('محصول با موفقیت ویرایش شد');
      } else {
        const { error } = await db.products.create(productData);
        if (error) throw error;
        toast.success('محصول با موفقیت ایجاد شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast.error('خطا در ذخیره محصول', error.message || JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="card w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[hsl(var(--color-border-subtle))] sticky top-0 bg-[hsl(var(--color-bg-secondary))] z-10">
          <h3 className="m-0">{product ? 'ویرایش محصول' : 'محصول جدید'}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* نام محصول */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Package className="w-4 h-4" />
                <span>نام محصول</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="مثال: پلتفرم مدیریت پروژه"
                required
              />
            </div>

            {/* توضیحات */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>توضیحات</span>
                <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input min-h-[100px]"
                placeholder="شرح کامل محصول و مزایای آن..."
                rows={4}
                required
              />
            </div>

            {/* دسته‌بندی و قیمت */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Tag className="w-4 h-4" />
                  <span>دسته‌بندی</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input"
                >
                  <option value="">انتخاب دسته</option>
                  <option value="saas">SaaS</option>
                  <option value="mobile-app">اپلیکیشن موبایل</option>
                  <option value="web-app">وب‌اپلیکیشن</option>
                  <option value="api">API</option>
                  <option value="service">خدمات</option>
                  <option value="other">سایر</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <DollarSign className="w-4 h-4" />
                  <span>قیمت (تومان)</span>
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="input"
                  placeholder="مثال: 5000000"
                />
              </div>
            </div>

            {/* وضعیت و تاریخ راه‌اندازی */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>وضعیت</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input"
                >
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                  <option value="development">در حال توسعه</option>
                  <option value="coming-soon">به زودی</option>
                  <option value="deprecated">منسوخ شده</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>تاریخ راه‌اندازی</span>
                </label>
                <input
                  type="date"
                  value={formData.launch_date}
                  onChange={(e) => setFormData({ ...formData, launch_date: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            {/* ویژگی‌ها */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>ویژگی‌های کلیدی</span>
              </label>
              <textarea
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                className="input min-h-[100px]"
                placeholder="ویژگی‌ها را با کاما جدا کنید (مثال: داشبورد تحلیلی, گزارش‌دهی خودکار, اپلیکیشن موبایل)"
                rows={4}
              />
            </div>

            {/* تکنولوژی‌ها */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <span>تکنولوژی‌ها</span>
              </label>
              <input
                type="text"
                value={formData.tech_stack}
                onChange={(e) => setFormData({ ...formData, tech_stack: e.target.value })}
                className="input"
                placeholder="مثال: React, Node.js, PostgreSQL"
              />
            </div>

            {/* بازار هدف و مدل درآمدی */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>بازار هدف</span>
                </label>
                <input
                  type="text"
                  value={formData.target_market}
                  onChange={(e) => setFormData({ ...formData, target_market: e.target.value })}
                  className="input"
                  placeholder="مثال: کسب‌وکارهای کوچک"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>مدل درآمدی</span>
                </label>
                <select
                  value={formData.revenue_model}
                  onChange={(e) => setFormData({ ...formData, revenue_model: e.target.value })}
                  className="input"
                >
                  <option value="">انتخاب کنید</option>
                  <option value="subscription">اشتراک ماهانه</option>
                  <option value="one-time">یک‌بار خرید</option>
                  <option value="freemium">فریمیوم</option>
                  <option value="commission">کمیسیون</option>
                  <option value="ads">تبلیغات</option>
                </select>
              </div>
            </div>

            {/* تصویر */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <ImageIcon className="w-4 h-4" />
                <span>آدرس تصویر</span>
              </label>
              <input
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="input"
                placeholder="https://example.com/image.jpg"
              />
              {formData.image_url && (
                <div className="mt-2">
                  <img 
                    src={formData.image_url} 
                    alt="Preview" 
                    className="w-full h-48 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPtiu2LfYpyDYr9ixINio2KfYsdi624zYstin2YbbjCDYqti12YjbjNixPC90ZXh0Pjwvc3ZnPg==';
                    }}
                  />
                </div>
              )}
            </div>

            {/* یادداشت */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>یادداشت</span>
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input min-h-[80px]"
                placeholder="یادداشت‌های اضافی..."
                rows={3}
              />
            </div>
          </div>

          {/* دکمه‌ها */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 order-1 sm:order-2 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'در حال ذخیره...' : product ? 'ویرایش محصول' : 'ثبت محصول'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1 order-2 sm:order-1"
              disabled={loading}
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
