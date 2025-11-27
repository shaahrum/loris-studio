import { useState } from 'react';
import { Building2, MapPin, Users, Bell, Lock, Globe } from 'lucide-react';

export function Settings() {
  const [activeTab, setActiveTab] = useState('organization');

  const tabs = [
    { id: 'organization', label: 'اطلاعات سازمان', icon: Building2 },
    { id: 'branches', label: 'شعب', icon: MapPin },
    { id: 'users', label: 'کاربران', icon: Users },
    { id: 'notifications', label: 'نوتیفیکیشن', icon: Bell },
    { id: 'security', label: 'امنیت', icon: Lock },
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
                          ? 'bg-[hsl(var(--color-primary))] text-white'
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
              <h3 className="mb-6">اطلاعات سازمان</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm mb-2">نام شرکت</label>
                  <input
                    type="text"
                    defaultValue="Loris Studio"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">شناسه ملی</label>
                  <input
                    type="text"
                    defaultValue="1234567890"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">آدرس</label>
                  <textarea
                    rows={3}
                    defaultValue="تهران، خیابان ولیعصر"
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2">تلفن</label>
                    <input
                      type="tel"
                      defaultValue="021-12345678"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2">ایمیل</label>
                    <input
                      type="email"
                      defaultValue="info@loris.studio"
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary">ذخیره تغییرات</button>
                  <button className="btn-outline">انصراف</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'branches' && (
            <div className="space-y-4">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3>شعب</h3>
                  <button className="btn-primary text-sm">افزودن شعبه</button>
                </div>
                <div className="space-y-3">
                  {['دفتر تهران', 'دفتر اصفهان'].map((branch, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                        <div>
                          <div>{branch}</div>
                          <div className="text-sm text-[hsl(var(--color-text-secondary))]">
                            ایران
                          </div>
                        </div>
                      </div>
                      <button className="btn-outline text-sm">ویرایش</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3>مدیریت کاربران</h3>
                <button className="btn-primary text-sm">کاربر جدید</button>
              </div>
              <div className="space-y-3">
                {['شاهرام رضایی - مدیر', 'رضا احمدی - توسعه‌دهنده', 'سارا کریمی - طراح'].map((user, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[hsl(var(--color-accent))] flex items-center justify-center text-white">
                        {user[0]}
                      </div>
                      <div>{user}</div>
                    </div>
                    <button className="btn-outline text-sm">ویرایش</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="card p-6">
              <h3 className="mb-6">تنظیمات نوتیفیکیشن</h3>
              <div className="space-y-4">
                {[
                  'اعلان‌های ایمیل',
                  'اعلان‌های پروژه',
                  'اعلان‌های جلسات',
                  'اعلان‌های مالی',
                  'اعلان‌های تیم',
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                    <span>{item}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--color-accent))]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="card p-6">
              <h3 className="mb-6">تنظیمات امنیتی</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm mb-2">رمز عبور فعلی</label>
                  <input
                    type="password"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">رمز عبور جدید</label>
                  <input
                    type="password"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">تکرار رمز عبور جدید</label>
                  <input
                    type="password"
                    className="input-field"
                  />
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary">تغییر رمز عبور</button>
                  <button className="btn-outline">انصراف</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}