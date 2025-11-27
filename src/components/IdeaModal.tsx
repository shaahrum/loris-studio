import { useState, useEffect } from 'react';
import { X, Lightbulb, User, FileText, Star, Loader2, Tag } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';

interface IdeaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  idea?: any;
}

export function IdeaModal({ isOpen, onClose, onSuccess, idea }: IdeaModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    submitter: '',
    category: '',
    priority: 3,
    status: 'new',
    tags: '',
    estimated_effort: '',
    potential_value: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (idea) {
        setFormData({
          title: idea.title || '',
          description: idea.description || '',
          submitter: idea.submitter || '',
          category: idea.category || '',
          priority: idea.priority || 3,
          status: idea.status || 'new',
          tags: idea.tags || '',
          estimated_effort: idea.estimated_effort || '',
          potential_value: idea.potential_value || '',
          notes: idea.notes || '',
        });
      } else {
        setFormData({
          title: '',
          description: '',
          submitter: '',
          category: '',
          priority: 3,
          status: 'new',
          tags: '',
          estimated_effort: '',
          potential_value: '',
          notes: '',
        });
      }
    }
  }, [isOpen, idea]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const ideaData: any = {
        title: formData.title,
        description: formData.description,
        submitter: formData.submitter || null,
        category: formData.category || null,
        priority: formData.priority,
        status: formData.status,
        tags: formData.tags || null,
        estimated_effort: formData.estimated_effort || null,
        potential_value: formData.potential_value || null,
        notes: formData.notes || null,
      };

      if (idea) {
        const { error } = await db.ideas.update(idea.id, ideaData);
        if (error) throw error;
        toast.success('ایده با موفقیت ویرایش شد');
      } else {
        const { error } = await db.ideas.create(ideaData);
        if (error) throw error;
        toast.success('ایده با موفقیت ایجاد شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving idea:', error);
      toast.error('خطا در ذخیره ایده', error.message || JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[hsl(var(--color-border-subtle))] sticky top-0 bg-[hsl(var(--color-bg-secondary))] z-10">
          <h3 className="m-0">{idea ? 'ویرایش ایده' : 'ایده جدید'}</h3>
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
            {/* عنوان */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Lightbulb className="w-4 h-4" />
                <span>عنوان ایده</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                placeholder="مثال: سیستم چت خودکار با AI"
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
                className="input min-h-[120px]"
                placeholder="شرح کامل ایده و کاربردهای آن..."
                rows={5}
                required
              />
            </div>

            {/* پیشنهاددهنده و دسته‌بندی */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <User className="w-4 h-4" />
                  <span>پیشنهاددهنده</span>
                </label>
                <input
                  type="text"
                  value={formData.submitter}
                  onChange={(e) => setFormData({ ...formData, submitter: e.target.value })}
                  className="input"
                  placeholder="نام فرد"
                />
              </div>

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
                  <option value="product">محصول</option>
                  <option value="feature">ویژگی</option>
                  <option value="improvement">بهبود</option>
                  <option value="marketing">بازاریابی</option>
                  <option value="process">فرایند</option>
                  <option value="other">سایر</option>
                </select>
              </div>
            </div>

            {/* اولویت و وضعیت */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Star className="w-4 h-4" />
                  <span>اولویت (۱ تا ۵)</span>
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                    className="flex-1"
                  />
                  <div className="flex items-center gap-1">
                    {[...Array(formData.priority)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>وضعیت</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input"
                >
                  <option value="new">جدید</option>
                  <option value="in-progress">در حال بررسی</option>
                  <option value="approved">تأیید شده</option>
                  <option value="implemented">اجرا شده</option>
                  <option value="rejected">رد شده</option>
                </select>
              </div>
            </div>

            {/* تلاش تخمینی و ارزش بالقوه */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>تلاش تخمینی</span>
                </label>
                <select
                  value={formData.estimated_effort}
                  onChange={(e) => setFormData({ ...formData, estimated_effort: e.target.value })}
                  className="input"
                >
                  <option value="">انتخاب کنید</option>
                  <option value="low">کم (۱-۲ هفته)</option>
                  <option value="medium">متوسط (۱-�� ماه)</option>
                  <option value="high">زیاد (۲-۶ ماه)</option>
                  <option value="very-high">خیلی زیاد (+۶ ماه)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>ارزش بالقوه</span>
                </label>
                <select
                  value={formData.potential_value}
                  onChange={(e) => setFormData({ ...formData, potential_value: e.target.value })}
                  className="input"
                >
                  <option value="">انتخاب کنید</option>
                  <option value="low">کم</option>
                  <option value="medium">متوسط</option>
                  <option value="high">زیاد</option>
                  <option value="very-high">خیلی زیاد</option>
                </select>
              </div>
            </div>

            {/* تگ‌ها */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Tag className="w-4 h-4" />
                <span>تگ‌ها</span>
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="input"
                placeholder="مثال: AI, چت‌بات, خودکار"
              />
              <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1">
                تگ‌ها را با کاما جدا کنید
              </p>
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
              {loading ? 'در حال ذخیره...' : idea ? 'ویرایش ایده' : 'ثبت ایده'}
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
