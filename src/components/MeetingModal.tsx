import { useState, useEffect } from 'react';
import { X, Calendar, Clock, Users, FileText, Check, MapPin } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';
import { logDatabaseError } from '../lib/errorHandler';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  meeting?: any;
  projectId?: string;
}

export function MeetingModal({ isOpen, onClose, onSuccess, meeting, projectId }: MeetingModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    type: 'internal',
    status: 'scheduled',
    attendees: '',
    minutes: '',
    location: '',
  });

  useEffect(() => {
    if (meeting) {
      setFormData({
        title: meeting.title || '',
        date: meeting.date || '',
        time: meeting.time || '',
        type: meeting.type || 'internal',
        status: meeting.status || 'scheduled',
        attendees: meeting.attendees || '',
        minutes: meeting.minutes || '',
        location: meeting.location || '',
      });
    } else {
      setFormData({
        title: '',
        date: '',
        time: '',
        type: 'internal',
        status: 'scheduled',
        attendees: '',
        minutes: '',
        location: '',
      });
    }
  }, [meeting, isOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      // 🔥 مهم: time اگه خالی بود، مقدار پیش‌فرض بده
      const meetingData: any = {
        title: formData.title,
        date: formData.date,
        type: formData.type,
        status: formData.status,
        time: formData.time || '00:00', // اگه خالی بود، مقدار پیش‌فرض
        location: formData.location || null,
        attendees: formData.attendees || null,
        minutes: formData.minutes || null,
      };
      
      // ✅ project_id حذف شد چون در schema نیست

      if (meeting) {
        const { error } = await db.meetings.update(meeting.id, meetingData);
        if (error) throw error;
        toast.success('جلسه ویرایش شد!', 'تغییرات با موفقیت ذخیره شد');
      } else {
        const { error } = await db.meetings.create(meetingData);
        if (error) throw error;
        toast.success('جلسه ایجاد شد!', 'جلسه جدید با موفقیت اضافه شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      const handled = logDatabaseError(
        meeting ? 'Update Meeting' : 'Create Meeting',
        error,
        { meetingData, projectId }
      );
      
      toast.error(
        'خطا در ذخیره جلسه!',
        handled.userMessage
      );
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
          <h3 className="m-0">{meeting ? 'ویرایش جلسه' : 'جلسه جدید'}</h3>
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
            {/* عنوان جلسه */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>عنوان جلسه</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                placeholder="مثال: جلسه بررسی طراحی"
                required
              />
            </div>

            {/* تاریخ و زمان */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Calendar className="w-4 h-4" />
                  <span>تاریخ</span>
                </label>
                <PersianDatePicker
                  value={formData.date}
                  onChange={(date) => setFormData({ ...formData, date })}
                  placeholder="انتخاب تاریخ"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Clock className="w-4 h-4" />
                  <span>ساعت</span>
                  <span className="text-xs text-[hsl(var(--color-text-tertiary))]">(اختیاری)</span>
                </label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            {/* نوع جلسه */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Users className="w-4 h-4" />
                <span>نوع جلسه</span>
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="input"
              >
                <option value="internal">داخلی</option>
                <option value="client">با مشتری</option>
                <option value="partner">با شریک</option>
              </select>
            </div>

            {/* وضعیت و مکان */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Check className="w-4 h-4" />
                  <span>وضعیت</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input"
                >
                  <option value="scheduled">برنامه‌ریزی شده</option>
                  <option value="completed">برگزار شده</option>
                  <option value="cancelled">لغو شده</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <MapPin className="w-4 h-4" />
                  <span>مکان</span>
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="input"
                  placeholder="دفتر / آنلاین"
                />
              </div>
            </div>

            {/* شرکت‌کنندگان */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Users className="w-4 h-4" />
                <span>شرکت‌کنندگان</span>
              </label>
              <input
                type="text"
                value={formData.attendees}
                onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                className="input"
                placeholder="اسامی را با ویرگول جدا کنید"
              />
              <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1 mr-1">
                مثال: علی، مریم، رضا
              </p>
            </div>

            {/* صورتجلسه */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>صورتجلسه</span>
              </label>
              <textarea
                value={formData.minutes}
                onChange={(e) => setFormData({ ...formData, minutes: e.target.value })}
                className="input min-h-[120px]"
                placeholder="خلاصه‌ای از مباحث مطرح شده، تصمیمات گرفته شده و اقدامات آینده..."
                rows={5}
              />
            </div>
          </div>

          {/* دکمه‌ها */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 order-1 sm:order-2"
            >
              {loading ? 'در حال ذخیره...' : meeting ? 'ویرایش جلسه' : 'ایجاد جلسه'}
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
