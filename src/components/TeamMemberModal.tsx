import { useState, useEffect } from 'react';
import { X, Loader2, Upload, User } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';

interface TeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  member?: any;
}

export function TeamMemberModal({ isOpen, onClose, onSuccess, member }: TeamMemberModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    salary: '',
    hire_date: '',
    status: 'active',
    skills: '',
    bio: '',
    avatar: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (member) {
        setFormData({
          name: member.name || '',
          role: member.role || '',
          email: member.email || '',
          phone: member.phone || '',
          salary: member.salary?.toString() || '',
          hire_date: member.hire_date || '',
          status: member.status || 'active',
          skills: member.skills || '',
          bio: member.bio || '',
          avatar: member.avatar || '',
        });
        setAvatarPreview(member.avatar || '');
      } else {
        setFormData({
          name: '',
          role: '',
          email: '',
          phone: '',
          salary: '',
          hire_date: new Date().toISOString().split('T')[0],
          status: 'active',
          skills: '',
          bio: '',
          avatar: '',
        });
        setAvatarPreview('');
      }
    }
  }, [isOpen, member]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // نمایش preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // آپلود به Supabase
    try {
      setUploading(true);
      const { url, error } = await db.storage.uploadAvatar(file);
      
      if (error) {
        toast.error('خطا در آپلود فایل', error.message);
        return;
      }

      if (url) {
        setFormData({ ...formData, avatar: url });
        toast.success('عکس با موفقیت آپلود شد');
      }
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast.error('خطا در آپلود فایل');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('نام و نام خانوادگی الزامی است');
      return;
    }

    if (!formData.role.trim()) {
      toast.error('نقش سازمانی الزامی است');
      return;
    }

    try {
      setLoading(true);
      
      const memberData = {
        ...formData,
        salary: formData.salary ? parseFloat(formData.salary) : null,
      };

      console.log('💾 Saving member data:', memberData);

      if (member) {
        // ویرایش
        const { error } = await db.teamMembers.update(member.id, memberData);
        if (error && error.code === 'PGRST205') {
          // جدول وجود نداره، در localStorage ذخیره کن
          console.log('⚠️ Table not found, using localStorage');
          const saved = localStorage.getItem('loris_team_members');
          const items = saved ? JSON.parse(saved) : [];
          const index = items.findIndex((m: any) => m.id === member.id);
          if (index !== -1) {
            items[index] = { ...items[index], ...memberData };
            localStorage.setItem('loris_team_members', JSON.stringify(items));
          }
        } else if (error) {
          throw error;
        }
        toast.success('اطلاعات عضو تیم با موفقیت ویرایش شد');
      } else {
        // ایجاد جدید
        const newMember = { ...memberData, id: crypto.randomUUID(), created_at: new Date().toISOString() };
        const { data, error } = await db.teamMembers.create(newMember);
        
        console.log('Create result:', { data, error });
        
        if (error && error.code === 'PGRST205') {
          // جدول وجود نداره، در localStorage ذخیره کن
          console.log('⚠️ Table not found, using localStorage');
          const saved = localStorage.getItem('loris_team_members');
          const items = saved ? JSON.parse(saved) : [];
          items.push(newMember);
          localStorage.setItem('loris_team_members', JSON.stringify(items));
        } else if (error) {
          throw error;
        }
        toast.success('عضو جدید با موفقیت اضافه شد');
      }
      
      onSuccess();
    } catch (error: any) {
      console.error('Error saving team member:', error);
      toast.error('خطا در ذخیره اطلاعات', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card-elevated w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* هدر */}
        <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] px-6 py-4 flex items-center justify-between">
          <h3>{member ? 'ویرایش عضو تیم' : 'افزودن عضو جدید'}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* فرم */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* عکس پروفایل */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-[hsl(var(--color-bg-tertiary))] flex items-center justify-center overflow-hidden border-2 border-[hsl(var(--color-border-subtle))]">
              {avatarPreview || formData.avatar ? (
                <img src={avatarPreview || formData.avatar} alt={formData.name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-[hsl(var(--color-text-tertiary))]" />
              )}
            </div>
            <div className="flex-1 space-y-3 w-full">
              <div>
                <label className="block text-sm mb-2">آپلود عکس پروفایل</label>
                <div className="flex items-center gap-2">
                  <label className="btn-outline cursor-pointer flex items-center gap-2 flex-1 justify-center">
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? 'در حال آپلود...' : 'انتخاب فایل'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  {(avatarPreview || formData.avatar) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, avatar: '' });
                        setAvatarPreview('');
                      }}
                      className="px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      حذف
                    </button>
                  )}
                </div>
                <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1">
                  حداکثر 2 مگابایت - PNG, JPG, GIF
                </p>
              </div>
              <div>
                <label className="block text-sm mb-2">یا آدرس عکس پروفای��</label>
                <input
                  type="url"
                  value={formData.avatar}
                  onChange={(e) => {
                    setFormData({ ...formData, avatar: e.target.value });
                    setAvatarPreview(e.target.value);
                  }}
                  className="input-field"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
            </div>
          </div>

          {/* نام و نقش */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                نام و نام خانوادگی <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                placeholder="مثال: علی احمدی"
                required
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                نقش سازمانی <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="input-field"
                required
              >
                <option value="">انتخاب کنید</option>
                <option value="developer">توسعه‌دهنده</option>
                <option value="designer">طراح</option>
                <option value="product-designer">طراح محصول</option>
                <option value="digital-marketer">دیجیتال مارکتر</option>
                <option value="project-manager">مدیر پروژه</option>
                <option value="admin">مدیر سیستم</option>
                <option value="viewer">مشاهده‌گر</option>
              </select>
            </div>
          </div>

          {/* ایمیل و تلفن */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">ایمیل</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
                placeholder="example@email.com"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">شماره تما��</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input-field"
                placeholder="09123456789"
                dir="ltr"
              />
            </div>
          </div>

          {/* حقوق و تاریخ استخدام */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">حقوق ماهیانه (تومان)</label>
              <input
                type="number"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                className="input-field"
                placeholder="مثال: 25000000"
                min="0"
                step="1000000"
              />
              {formData.salary && parseFloat(formData.salary) > 0 && (
                <p className="text-xs text-[hsl(var(--color-text-secondary))] mt-1">
                  {(parseFloat(formData.salary) / 1000000).toFixed(1)} میلیون تومان
                </p>
              )}
            </div>

            <div>
              <PersianDatePicker
                label="تاریخ ��ستخدام"
                value={formData.hire_date}
                onChange={(value) => setFormData({ ...formData, hire_date: value })}
                placeholder="انتخاب تاریخ"
              />
            </div>
          </div>

          {/* وضعیت */}
          <div>
            <label className="block text-sm mb-2">وضعیت</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="input-field"
            >
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
              <option value="on-leave">مرخصی</option>
            </select>
          </div>

          {/* مهارت‌ها */}
          <div>
            <label className="block text-sm mb-2">مهارت‌ها</label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              className="input-field"
              placeholder="مثال: React, TypeScript, Node.js"
            />
            <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1">
              مهارت‌ها را با ویرگول جدا کنید
            </p>
          </div>

          {/* بیوگرافی */}
          <div>
            <label className="block text-sm mb-2">درباره</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="input-field resize-none"
              rows={4}
              placeholder="اطلاعات بیشتر درباره عضو تیم..."
            />
          </div>

          {/* دکمه‌ها */}
          <div className="flex items-center gap-3 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{member ? 'ذخیره تغییرات' : 'افزودن عضو'}</span>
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
