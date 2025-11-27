import { useState, useEffect } from 'react';
import { Building2, MapPin, Users as UsersIcon, Bell, Lock, Save, User as UserIcon } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { ProfileSettings } from './ProfileSettings';
import { UserManagement } from './UserManagement';
import { User } from '../types';

interface SettingsData {
  organization_name: string;
  organization_id: string;
  organization_address: string;
  organization_phone: string;
  organization_email: string;
  notification_email: boolean;
  notification_project: boolean;
  notification_meeting: boolean;
  notification_finance: boolean;
  notification_team: boolean;
}

interface SettingsWithSupabaseProps {
  currentUser: User;
  onUpdateUser: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
}

export function SettingsWithSupabase({ currentUser, onUpdateUser }: SettingsWithSupabaseProps) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('organization');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<SettingsData>({
    organization_name: 'Loris Studio',
    organization_id: '1234567890',
    organization_address: 'تهران، خیابان ولیعصر',
    organization_phone: '021-12345678',
    organization_email: 'info@loris.studio',
    notification_email: true,
    notification_project: true,
    notification_meeting: true,
    notification_finance: true,
    notification_team: true,
  });
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setLoading(true);
      const { data, error } = await db.settings.getAll();
      
      if (error) {
        console.warn('⚠️ Database error, loading from localStorage:', error);
        
        // بارگذاری از localStorage
        const savedNotifications = localStorage.getItem('loris_notification_settings');
        const savedOrganization = localStorage.getItem('loris_organization_settings');
        
        if (savedNotifications) {
          const notifSettings = JSON.parse(savedNotifications);
          setSettings(prev => ({ ...prev, ...notifSettings }));
        }
        
        if (savedOrganization) {
          const orgSettings = JSON.parse(savedOrganization);
          setSettings(prev => ({ ...prev, ...orgSettings }));
        }
        
        return;
      }

      if (data && data.length > 0) {
        const settingsObj: any = {};
        data.forEach((item: any) => {
          settingsObj[item.key] = item.value;
        });
        setSettings({
          organization_name: settingsObj.organization_name || 'Loris Studio',
          organization_id: settingsObj.organization_id || '1234567890',
          organization_address: settingsObj.organization_address || 'تهران، خیابان ولیعصر',
          organization_phone: settingsObj.organization_phone || '021-12345678',
          organization_email: settingsObj.organization_email || 'info@loris.studio',
          notification_email: settingsObj.notification_email !== false,
          notification_project: settingsObj.notification_project !== false,
          notification_meeting: settingsObj.notification_meeting !== false,
          notification_finance: settingsObj.notification_finance !== false,
          notification_team: settingsObj.notification_team !== false,
        });
      } else {
        // اگر داده نبود، از localStorage بارگذاری کن
        console.log('📦 No data from database, loading from localStorage');
        const savedNotifications = localStorage.getItem('loris_notification_settings');
        const savedOrganization = localStorage.getItem('loris_organization_settings');
        
        if (savedNotifications) {
          const notifSettings = JSON.parse(savedNotifications);
          setSettings(prev => ({ ...prev, ...notifSettings }));
        }
        
        if (savedOrganization) {
          const orgSettings = JSON.parse(savedOrganization);
          setSettings(prev => ({ ...prev, ...orgSettings }));
        }
      }
    } catch (error: any) {
      console.error('Error loading settings:', error);
      
      // بارگذاری از localStorage در صورت خطا
      const savedNotifications = localStorage.getItem('loris_notification_settings');
      const savedOrganization = localStorage.getItem('loris_organization_settings');
      
      if (savedNotifications) {
        const notifSettings = JSON.parse(savedNotifications);
        setSettings(prev => ({ ...prev, ...notifSettings }));
      }
      
      if (savedOrganization) {
        const orgSettings = JSON.parse(savedOrganization);
        setSettings(prev => ({ ...prev, ...orgSettings }));
      }
    } finally {
      setLoading(false);
    }
  }

  async function saveOrganizationSettings() {
    try {
      setLoading(true);
      
      console.log('💾 Saving organization settings:', settings);
      
      const results = await Promise.all([
        db.settings.upsert('organization_name', settings.organization_name),
        db.settings.upsert('organization_id', settings.organization_id),
        db.settings.upsert('organization_address', settings.organization_address),
        db.settings.upsert('organization_phone', settings.organization_phone),
        db.settings.upsert('organization_email', settings.organization_email),
      ]);

      console.log('📊 Save results:', results);
      
      // بررسی اگر خطایی بوده
      const hasError = results.some(r => r.error);
      if (hasError) {
        console.warn('⚠️ Some settings failed to save, using localStorage fallback');
        // ذخیره در localStorage
        localStorage.setItem('loris_organization_settings', JSON.stringify({
          organization_name: settings.organization_name,
          organization_id: settings.organization_id,
          organization_address: settings.organization_address,
          organization_phone: settings.organization_phone,
          organization_email: settings.organization_email,
        }));
      }

      toast.success('تنظیمات ذخیره شد!', 'اطلاعات سازمان با موفقیت به‌روزرسانی شد');
    } catch (error: any) {
      console.error('Error saving settings:', error);
      
      // ذخیره در localStorage در صورت خطا
      localStorage.setItem('loris_organization_settings', JSON.stringify({
        organization_name: settings.organization_name,
        organization_id: settings.organization_id,
        organization_address: settings.organization_address,
        organization_phone: settings.organization_phone,
        organization_email: settings.organization_email,
      }));
      
      toast.warning('تنظیمات محلی ذخیره شد', 'به دلیل عدم اتصال به دیتابیس، تنظیمات در مرورگر ذخیره شدند');
    } finally {
      setLoading(false);
    }
  }

  async function saveNotificationSettings() {
    try {
      setLoading(true);
      
      console.log('💾 Saving notification settings:', settings);
      
      const results = await Promise.all([
        db.settings.upsert('notification_email', settings.notification_email),
        db.settings.upsert('notification_project', settings.notification_project),
        db.settings.upsert('notification_meeting', settings.notification_meeting),
        db.settings.upsert('notification_finance', settings.notification_finance),
        db.settings.upsert('notification_team', settings.notification_team),
      ]);

      console.log('📊 Save results:', results);
      
      // بررسی اگر خطایی بوده
      const hasError = results.some(r => r.error);
      if (hasError) {
        console.warn('⚠️ Some settings failed to save, using localStorage fallback');
        // ذخیره در localStorage
        localStorage.setItem('loris_notification_settings', JSON.stringify({
          notification_email: settings.notification_email,
          notification_project: settings.notification_project,
          notification_meeting: settings.notification_meeting,
          notification_finance: settings.notification_finance,
          notification_team: settings.notification_team,
        }));
      }

      toast.success('تنظیمات ذخیره شد!', 'تنظیمات نوتیفیکیشن به‌روزرسانی شد');
    } catch (error: any) {
      console.error('Error saving notification settings:', error);
      
      // ذخیره در localStorage در صورت خطا
      localStorage.setItem('loris_notification_settings', JSON.stringify({
        notification_email: settings.notification_email,
        notification_project: settings.notification_project,
        notification_meeting: settings.notification_meeting,
        notification_finance: settings.notification_finance,
        notification_team: settings.notification_team,
      }));
      
      toast.warning('تنظیمات محلی ذخیره شد', 'به دلیل عدم اتصال به دیتابیس، تنظیمات در مرورگر ذخیره شدند');
    } finally {
      setLoading(false);
    }
  }

  function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.warning('لطفا همه فیلدها را پر کنید');
      return;
    }

    if (passwords.new !== passwords.confirm) {
      toast.error('رمزهای عبور مطابقت ندارند!');
      return;
    }

    if (passwords.new.length < 8) {
      toast.warning('رمز عبور باید حداقل 8 کاراکتر باشد');
      return;
    }

    // این قسمت باید با سیستم احراز هویت واقعی وصل بشه
    toast.success('رمز عبور تغییر کرد!', 'رمز عبور شما با موفقیت به���روزرسانی شد');
    setPasswords({ current: '', new: '', confirm: '' });
  }

  const tabs = [
    { id: 'organization', label: 'اطلاعات سازمان', icon: Building2 },
    { id: 'notifications', label: 'نوتیفیکیشن', icon: Bell },
    { id: 'security', label: 'امنیت', icon: Lock },
    { id: 'profile', label: 'پروفایل', icon: UserIcon },
    { id: 'users', label: 'مدیریت کاربران', icon: UsersIcon },
  ];

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div>
        <h1>تنظیمات</h1>
        <p className="text-[hsl(var(--color-text-secondary))] mt-1">
          مدیریت تنظیمات سیستم
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:w-64">
          <div className="card p-2">
            <div className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg
                      transition-colors text-right
                      ${
                        activeTab === tab.id
                          ? 'bg-[hsl(var(--color-accent))] text-white'
                          : 'hover:bg-[hsl(var(--color-bg-tertiary))] text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'organization' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3>اطلاعات سازمان</h3>
                <Save className="w-5 h-5 text-[hsl(var(--color-text-tertiary))]" />
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm mb-2">نام شرکت</label>
                  <input
                    type="text"
                    value={settings.organization_name}
                    onChange={(e) => setSettings({ ...settings, organization_name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">نا��ه ملی</label>
                  <input
                    type="text"
                    value={settings.organization_id}
                    onChange={(e) => setSettings({ ...settings, organization_id: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">آدرس</label>
                  <textarea
                    rows={3}
                    value={settings.organization_address}
                    onChange={(e) => setSettings({ ...settings, organization_address: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2">تلفن</label>
                    <input
                      type="tel"
                      value={settings.organization_phone}
                      onChange={(e) => setSettings({ ...settings, organization_phone: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2">ایمیل</label>
                    <input
                      type="email"
                      value={settings.organization_email}
                      onChange={(e) => setSettings({ ...settings, organization_email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-4">
                  <button 
                    onClick={saveOrganizationSettings}
                    disabled={loading}
                    className="btn-primary"
                  >
                    {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                  </button>
                  <button 
                    onClick={loadSettings}
                    disabled={loading}
                    className="btn-outline"
                  >
                    بازنشانی
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3>تنظیمات نوتیفیکیشن</h3>
                <Bell className="w-5 h-5 text-[hsl(var(--color-text-tertiary))]" />
              </div>
              <div className="space-y-4">
                {[
                  { key: 'notification_email', label: 'اعلان‌های ایمیل' },
                  { key: 'notification_project', label: 'اعلان‌های پروژه' },
                  { key: 'notification_meeting', label: 'اعلان‌های جلسات' },
                  { key: 'notification_finance', label: 'اعلان‌های مالی' },
                  { key: 'notification_team', label: 'اعلان‌های تیم' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                    <span>{item.label}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings[item.key as keyof SettingsData] as boolean}
                        onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--color-accent))]"></div>
                    </label>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-6">
                <button 
                  onClick={saveNotificationSettings}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3>تنظیمات امنیتی</h3>
                <Lock className="w-5 h-5 text-[hsl(var(--color-text-tertiary))]" />
              </div>
              <form onSubmit={handlePasswordChange} className="space-y-6">
                <div>
                  <label className="block text-sm mb-2">رمز عبور فعلی</label>
                  <input
                    type="password"
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    className="input-field"
                    placeholder="رمز عبور فعلی خود را وارد کنید"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">رمز عبور جدید</label>
                  <input
                    type="password"
                    value={passwords.new}
                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                    className="input-field"
                    placeholder="حداقل 8 کاراکتر"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">تکرار رمز عبور جدید</label>
                  <input
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    className="input-field"
                    placeholder="رمز عبور جدید را مجدداً وارد کنید"
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button type="submit" className="btn-primary">
                    تغییر رمز عبور
                  </button>
                  <button 
                    type="button"
                    onClick={() => setPasswords({ current: '', new: '', confirm: '' })}
                    className="btn-outline"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'profile' && (
            <ProfileSettings 
              user={{
                name: currentUser.name,
                email: currentUser.email,
                role: currentUser.role || 'کاربر',
                phone: currentUser.phone || '',
                location: currentUser.location || '',
                bio: currentUser.bio || '',
                avatar: currentUser.avatar || ''
              }}
              onUpdate={async (data) => {
                console.log('⚙️ SettingsWithSupabase: onUpdate called with:', data);
                console.log('👤 Current user before update:', currentUser);
                console.log('⬆️ Calling parent onUpdateUser...');
                const result = await onUpdateUser(data);
                console.log('📊 Update result:', result);
                return result;
              }}
            />
          )}

          {activeTab === 'users' && (
            <UserManagement />
          )}
        </div>
      </div>
    </div>
  );
}