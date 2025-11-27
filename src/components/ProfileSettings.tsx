import { useState, useEffect } from 'react';
import { User, Camera, Save, Upload } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

interface ProfileData {
  name: string;
  email: string;
  role: string;
  phone: string;
  location: string;
  bio: string;
  avatar: string;
}

interface ProfileSettingsProps {
  user: ProfileData;
  onUpdate: (data: ProfileData) => Promise<{ success: boolean; error?: string }>;
}

export function ProfileSettings({ user, onUpdate }: ProfileSettingsProps) {
  const toast = useToast();
  const [formData, setFormData] = useState<ProfileData>(user);
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || '');

  // آپدیت فرم وقتی user prop تغییر کرد
  useEffect(() => {
    setFormData(user);
    setAvatarPreview(user.avatar || '');
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.warning('حجم فایل نباید بیشتر از 2 مگابایت باشد');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        setFormData({ ...formData, avatar: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    console.log('📝 ProfileSettings: handleSubmit called');
    console.log('📋 Form data:', formData);

    try {
      // ارسال به پدر برای ذخیره در Supabase
      console.log('⬆️ Calling onUpdate with:', formData);
      const result = await onUpdate(formData);
      
      if (result.success) {
        toast.success('پروفایل ذخیره شد!', 'اطلاعات شما با موفقیت به‌روزرسانی شد');
      } else {
        toast.error('خطا در ذخیره!', result.error || 'لطفاً دوباره تلاش کنید');
      }
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      toast.error('خطا در ذخیره پروفایل!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar Upload */}
      <div className="flex flex-col items-center gap-4 p-6 card">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white overflow-hidden">
            {avatarPreview ? (
              <img 
                src={avatarPreview} 
                alt="Avatar" 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-16 h-16" />
            )}
          </div>
          <label className="absolute bottom-0 right-0 p-2 bg-[hsl(var(--color-accent))] rounded-full cursor-pointer hover:bg-[hsl(var(--color-accent))]/90 transition-colors shadow-lg">
            <Camera className="w-5 h-5 text-white" />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>
        <div className="text-center">
          <p className="text-sm text-[hsl(var(--color-text-secondary))]">
            برای تغییر عکس پروفایل کلیک کنید
          </p>
          <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1">
            JPG، PNG - حداکثر 2MB
          </p>
        </div>
      </div>

      {/* Personal Info */}
      <div className="card p-6">
        <h4 className="mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-[hsl(var(--color-accent))]" />
          اطلاعات شخصی
        </h4>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">نام و نام خانوادگی</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                placeholder="نام کامل"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">ایمیل</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
                placeholder="email@example.com"
                dir="ltr"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">نقش</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="input-field"
              >
                <option value="مدیر فنی">مدیر فنی</option>
                <option value="مدیر پروژه">مدیر پروژه</option>
                <option value="توسعه‌دهنده">توسعه‌دهنده</option>
                <option value="طراح">طراح</option>
                <option value="مدیر">مدیر</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">تلفن</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input-field"
                placeholder="09121234567"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2">موقعیت</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="input-field"
              placeholder="تهران"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">درباره من</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="input-field min-h-[100px]"
              placeholder="توضیح کوتاهی درباره خودتان..."
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          <Save className="w-5 h-5" />
          {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
        </button>
        <button
          type="button"
          onClick={() => setFormData(user)}
          className="btn-outline"
        >
          بازنشانی
        </button>
      </div>
    </form>
  );
}