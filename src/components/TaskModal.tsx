import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';
import { logDatabaseError } from '../lib/errorHandler';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  task?: any;
  projectId: string;
}

export function TaskModal({ isOpen, onClose, onSuccess, task, projectId }: TaskModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    assigned_to: '',
    due_date: '',
  });

  useEffect(() => {
    if (isOpen) {
      loadTeamMembers();
      if (task) {
        setFormData({
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'todo',
          priority: task.priority || 'medium',
          assigned_to: task.assigned_to || '',
          due_date: task.due_date || '',
        });
      } else {
        setFormData({
          title: '',
          description: '',
          status: 'todo',
          priority: 'medium',
          assigned_to: '',
          due_date: '',
        });
      }
    }
  }, [isOpen, task]);

  async function loadTeamMembers() {
    try {
      const { data, error } = await db.teamMembers.getAll();
      if (error) throw error;
      setTeamMembers(data || []);
    } catch (error) {
      console.error('Error loading team members:', error);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('عنوان تسک الزامی است');
      return;
    }

    try {
      setLoading(true);
      
      const taskData = {
        ...formData,
        project_id: projectId,
      };

      if (task) {
        // ویرایش
        const { error } = await db.tasks.update(task.id, taskData);
        if (error) throw error;
        toast.success('تسک ویرایش شد!', 'تغییرات با موفقیت ذخیره شد');
      } else {
        // ایجاد جدید
        const { error } = await db.tasks.create(taskData);
        if (error) throw error;
        toast.success('تسک ایجاد شد!', 'تسک جدید با موفقیت اضافه شد');
      }
      
      onSuccess();
    } catch (error: any) {
      const handled = logDatabaseError(
        task ? 'Update Task' : 'Create Task',
        error,
        { taskData, projectId }
      );
      
      toast.error(
        'خطا در ذخیره تسک!',
        handled.userMessage
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card-elevated w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* هدر */}
        <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] px-6 py-4 flex items-center justify-between">
          <h3>{task ? 'ویرایش تسک' : 'تسک جدید'}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* فرم */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* عنوان */}
          <div>
            <label className="block text-sm mb-2">
              عنوان تسک <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input-field"
              placeholder="مثال: طراحی رابط کاربری"
              required
            />
          </div>

          {/* توضیحات */}
          <div>
            <label className="block text-sm mb-2">توضیحات</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field resize-none"
              rows={4}
              placeholder="جزئیات تسک را وارد کنید..."
            />
          </div>

          {/* وضعیت و اولویت */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">وضعیت</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="todo">انجام نشده</option>
                <option value="in-progress">در حال انجام</option>
                <option value="review">بررسی</option>
                <option value="done">انجام شده</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">اولویت</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="input-field"
              >
                <option value="low">کم</option>
                <option value="medium">متوسط</option>
                <option value="high">بالا</option>
                <option value="urgent">فوری</option>
              </select>
            </div>
          </div>

          {/* مسئول و تاریخ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">مسئول انجام</label>
              <select
                value={formData.assigned_to}
                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                className="input-field"
              >
                <option value="">انتخاب کنید</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.name}>
                    {member.name} - {member.role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <PersianDatePicker
                label="تاریخ سررسید"
                value={formData.due_date}
                onChange={(value) => setFormData({ ...formData, due_date: value })}
                placeholder="انتخاب تاریخ"
              />
            </div>
          </div>

          {/* دکمه‌ها */}
          <div className="flex items-center gap-3 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{task ? 'ذخیره تغییرات' : 'ایجاد تسک'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn-outline flex-1"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
