import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  project?: any;
}

export function ProjectModal({ isOpen, onClose, onSuccess, project }: ProjectModalProps) {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    customer_name: '',
    status: 'planning',
    progress: '0',
    start_date: '',
    end_date: '',
    budget: '',
    description: '',
    team_members: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        customer_name: project.customer_name || '',
        status: project.status || 'planning',
        progress: project.progress?.toString() || '0',
        start_date: project.start_date || '',
        end_date: project.end_date || '',
        budget: project.budget ? project.budget.toString() : '',
        description: project.description || '',
        team_members: Array.isArray(project.team_members) ? project.team_members.join(', ') : ''
      });
    } else {
      setFormData({
        name: '',
        customer_name: '',
        status: 'planning',
        progress: '0',
        start_date: '',
        end_date: '',
        budget: '',
        description: '',
        team_members: ''
      });
    }
    setErrors({});
  }, [project, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'نام پروژه الزامی است';
    }

    if (!formData.customer_name.trim()) {
      newErrors.customer_name = 'نام مشتری الزامی است';
    }

    if (!formData.start_date) {
      newErrors.start_date = 'تاریخ شروع الزامی است';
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
        name: formData.name,
        customer_name: formData.customer_name,
        status: formData.status,
        progress: parseInt(formData.progress) || 0,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        description: formData.description || null,
        team_members: formData.team_members 
          ? formData.team_members.split(',').map(m => m.trim()).filter(m => m)
          : []
      };

      if (project) {
        const { error } = await db.projects.update(project.id, dataToSubmit);
        if (error) throw error;
        toast.success('پروژه با موفقیت ویرایش شد');
      } else {
        const { error } = await db.projects.create(dataToSubmit);
        if (error) throw error;
        toast.success('پروژه با موفقیت اضافه شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving project:', error);
      
      if (error.message && error.message.includes('row-level security')) {
        toast.error(
          'خطای دسترسی!',
          'جدول projects دارای RLS است. در Supabase Dashboard غیرفعالش کن.'
        );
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
          <h3>{project ? 'ویرایش پروژه' : 'پروژه جدید'}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* اطلاعات اصلی */}
          <div className="space-y-4">
            <h4>اطلاعات اصلی</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                  نام پروژه *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="پروژه وب‌سایت شرکتی"
                />
                {errors.name && (
                  <p className="text-red-400 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                  نام مشتری *
                </label>
                <input
                  type="text"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  className={`input-field ${errors.customer_name ? 'border-red-500' : ''}`}
                  placeholder="شرکت ABC"
                />
                {errors.customer_name && (
                  <p className="text-red-400 text-sm mt-1">{errors.customer_name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                  وضعیت
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input-field"
                >
                  <option value="planning">برنامه‌ریزی</option>
                  <option value="in-progress">در حال انجام</option>
                  <option value="review">بررسی</option>
                  <option value="completed">تکمیل شده</option>
                  <option value="on-hold">متوقف شده</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                  پیشرفت (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(e) => setFormData({ ...formData, progress: e.target.value })}
                  className="input-field"
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PersianDatePicker
                label="تاریخ شروع"
                value={formData.start_date}
                onChange={(date) => setFormData({ ...formData, start_date: date })}
                error={errors.start_date}
                required
              />

              <PersianDatePicker
                label="تاریخ پایان"
                value={formData.end_date}
                onChange={(date) => setFormData({ ...formData, end_date: date })}
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                بودجه (تومان)
              </label>
              <input
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="input-field"
                placeholder="50000000"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                توضیحات
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field min-h-[100px]"
                placeholder="توضیحات پروژه..."
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
                اعضای تیم (با کاما جدا کنید)
              </label>
              <input
                type="text"
                value={formData.team_members}
                onChange={(e) => setFormData({ ...formData, team_members: e.target.value })}
                className="input-field"
                placeholder="علی احمدی, سارا محمدی, رضا کریمی"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1"
              disabled={loading}
            >
              لغو
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading}
            >
              {loading ? 'در حال ذخیره...' : project ? 'ویرایش' : 'افزودن'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}