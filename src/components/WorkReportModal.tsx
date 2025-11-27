import { useState, useEffect } from 'react';
import { X, FileText, Calendar, User, Clock, Upload, File, Loader2 } from 'lucide-react';
import { db } from '../lib/supabase';
import { supabase } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';

interface WorkReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  report?: any;
  teamMembers: any[];
}

export function WorkReportModal({ isOpen, onClose, onSuccess, report, teamMembers }: WorkReportModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string>('');
  
  const [formData, setFormData] = useState({
    team_member_id: '',
    member_name: '',
    report_date: '',
    hours_worked: '',
    tasks_completed: '',
    challenges: '',
    notes: '',
    report_type: 'daily',
  });

  useEffect(() => {
    if (isOpen) {
      if (report) {
        setFormData({
          team_member_id: report.team_member_id || '',
          member_name: report.member_name || '',
          report_date: report.report_date || '',
          hours_worked: report.hours_worked?.toString() || '',
          tasks_completed: report.tasks_completed || '',
          challenges: report.challenges || '',
          notes: report.notes || '',
          report_type: report.report_type || 'daily',
        });
        setExistingFileUrl(report.file_url || '');
        setSelectedFile(null);
      } else {
        setFormData({
          team_member_id: '',
          member_name: '',
          report_date: new Date().toISOString().split('T')[0],
          hours_worked: '8',
          tasks_completed: '',
          challenges: '',
          notes: '',
          report_type: 'daily',
        });
        setExistingFileUrl('');
        setSelectedFile(null);
      }
    }
  }, [isOpen, report]);

  async function uploadFile(file: File): Promise<string | null> {
    try {
      setUploading(true);
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `work-reports/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('loris-contracts')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = await supabase.storage
        .from('loris-contracts')
        .getPublicUrl(filePath);

      return urlData?.publicUrl || filePath;
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('خطا در آپلود فایل');
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      let fileUrl = existingFileUrl;

      if (selectedFile) {
        const uploadedUrl = await uploadFile(selectedFile);
        if (uploadedUrl) {
          fileUrl = uploadedUrl;
        }
      }

      const reportData: any = {
        team_member_id: formData.team_member_id || null,
        member_name: formData.member_name,
        report_date: formData.report_date,
        hours_worked: parseFloat(formData.hours_worked) || 0,
        tasks_completed: formData.tasks_completed,
        challenges: formData.challenges || null,
        notes: formData.notes || null,
        report_type: formData.report_type,
        file_url: fileUrl || null,
      };

      if (report) {
        const { error } = await db.workReports.update(report.id, reportData);
        if (error && error.code === 'PGRST205') {
          // جدول وجود نداره، در localStorage ذخیره کن
          console.log('⚠️ Table work_reports not found, using localStorage');
          const saved = localStorage.getItem('loris_work_reports');
          const items = saved ? JSON.parse(saved) : [];
          const index = items.findIndex((r: any) => r.id === report.id);
          if (index !== -1) {
            items[index] = { ...items[index], ...reportData };
            localStorage.setItem('loris_work_reports', JSON.stringify(items));
          }
        } else if (error) {
          throw error;
        }
        toast.success('گزارش کار با موفقیت ویرایش شد');
      } else {
        const newReport = { ...reportData, id: crypto.randomUUID(), created_at: new Date().toISOString() };
        const { error } = await db.workReports.create(newReport);
        if (error && error.code === 'PGRST205') {
          // جدول وجود نداره، در localStorage ذخیره کن
          console.log('⚠️ Table work_reports not found, using localStorage');
          const saved = localStorage.getItem('loris_work_reports');
          const items = saved ? JSON.parse(saved) : [];
          items.push(newReport);
          localStorage.setItem('loris_work_reports', JSON.stringify(items));
        } else if (error) {
          throw error;
        }
        toast.success('گزارش کار با موفقیت ثبت شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving work report:', error);
      toast.error('خطا در ذخیره گزارش', error.message || JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      toast.error('فرمت فایل مجاز نیست');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('حجم فایل نباید بیشتر از 5 مگابایت باشد');
      return;
    }

    setSelectedFile(file);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[hsl(var(--color-border-subtle))] sticky top-0 bg-[hsl(var(--color-bg-secondary))] z-10">
          <h3 className="m-0">{report ? 'ویرایش گزارش کار' : 'ثبت گزارش کار'}</h3>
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
            {/* انتخاب عضو و نوع گزارش */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <User className="w-4 h-4" />
                  <span>عضو تیم</span>
                </label>
                {teamMembers.length > 0 ? (
                  <select
                    value={formData.team_member_id}
                    onChange={(e) => {
                      const memberId = e.target.value;
                      const member = teamMembers.find(m => m.id === memberId);
                      setFormData({
                        ...formData,
                        team_member_id: memberId,
                        member_name: member?.name || ''
                      });
                    }}
                    className="input"
                    required
                  >
                    <option value="">انتخاب عضو تیم</option>
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={formData.member_name}
                    onChange={(e) => setFormData({ ...formData, member_name: e.target.value })}
                    className="input"
                    placeholder="نام فرد"
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <FileText className="w-4 h-4" />
                  <span>نوع گزارش</span>
                </label>
                <select
                  value={formData.report_type}
                  onChange={(e) => setFormData({ ...formData, report_type: e.target.value })}
                  className="input"
                >
                  <option value="daily">روزانه</option>
                  <option value="weekly">هفتگی</option>
                  <option value="monthly">ماهانه</option>
                </select>
              </div>
            </div>

            {/* تاریخ و ساعات کار */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Calendar className="w-4 h-4" />
                  <span>تاریخ</span>
                </label>
                <PersianDatePicker
                  value={formData.report_date}
                  onChange={(date) => setFormData({ ...formData, report_date: date })}
                  placeholder="انتخاب تاریخ"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Clock className="w-4 h-4" />
                  <span>ساعات کار</span>
                </label>
                <input
                  type="number"
                  value={formData.hours_worked}
                  onChange={(e) => setFormData({ ...formData, hours_worked: e.target.value })}
                  className="input"
                  placeholder="مثال: 8"
                  step="0.5"
                  min="0"
                  max="24"
                  required
                />
              </div>
            </div>

            {/* وظایف انجام شده */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>وظایف انجام شده</span>
              </label>
              <textarea
                value={formData.tasks_completed}
                onChange={(e) => setFormData({ ...formData, tasks_completed: e.target.value })}
                className="input min-h-[120px]"
                placeholder="شرح وظایف و دستاوردهای امروز..."
                rows={5}
                required
              />
            </div>

            {/* چالش‌ها */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>چالش‌ها و موانع</span>
              </label>
              <textarea
                value={formData.challenges}
                onChange={(e) => setFormData({ ...formData, challenges: e.target.value })}
                className="input min-h-[80px]"
                placeholder="چالش‌ها، مشکلات یا نیازها (اختیاری)"
                rows={3}
              />
            </div>

            {/* فایل ضمیمه */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Upload className="w-4 h-4" />
                <span>فایل ضمیمه (اختیاری)</span>
              </label>
              
              <div className="space-y-2">
                {existingFileUrl && !selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
                    <div className="flex items-center gap-2">
                      <File className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                      <span className="text-sm">فایل موجود</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.open(existingFileUrl, '_blank')}
                        className="text-sm text-[hsl(var(--color-accent))] hover:underline"
                      >
                        مشاهده
                      </button>
                      <button
                        type="button"
                        onClick={() => setExistingFileUrl('')}
                        className="text-sm text-red-500 hover:underline"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                )}

                {selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <File className="w-5 h-5 text-green-400" />
                      <span className="text-sm">{selectedFile.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-sm text-red-500 hover:underline"
                    >
                      حذف
                    </button>
                  </div>
                )}

                <label className="btn-outline flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{selectedFile || existingFileUrl ? 'تغییر فایل' : 'انتخاب فایل'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* یادداشت */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>یادداشت اضافی</span>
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
              disabled={loading || uploading}
              className="btn-primary flex-1 order-1 sm:order-2 flex items-center justify-center gap-2"
            >
              {(loading || uploading) && <Loader2 className="w-4 h-4 animate-spin" />}
              {uploading ? 'در حال آپلود...' : loading ? 'در حال ذخیره...' : report ? 'ویرایش گزارش' : 'ثبت گزارش'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1 order-2 sm:order-1"
              disabled={loading || uploading}
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
