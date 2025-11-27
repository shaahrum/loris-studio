import { useState, useEffect, useRef } from 'react';
import { Search, Bell, Menu, User, LogOut, Settings as SettingsIcon, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { User as UserType } from '../types';
import { db } from '../lib/supabase';

interface TopBarProps {
  onMenuClick: () => void;
  user: UserType | null;
  onNavigate?: (page: string) => void;
  onLogout?: () => void;
}

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export function TopBar({ onMenuClick, user, onNavigate, onLogout }: TopBarProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // بارگذاری نوتیفیکیشن‌های واقعی از آخرین تغییرات دیتابیس
  useEffect(() => {
    loadRecentActivities();
  }, []);

  async function loadRecentActivities() {
    try {
      // گرفتن آخرین تغییرات از دیتابیس
      const [customersRes, projectsRes, meetingsRes] = await Promise.all([
        db.customers.getAll(),
        db.projects.getAll(),
        db.meetings.getAll()
      ]);

      const recentNotifications: Notification[] = [];

      // آخرین مشتریان
      if (customersRes.data && customersRes.data.length > 0) {
        const latest = customersRes.data.slice(0, 2);
        latest.forEach(customer => {
          recentNotifications.push({
            id: `customer-${customer.id}`,
            type: 'success',
            title: 'مشتری جدید',
            message: `${customer.name} به لیست مشتریان اضافه شد`,
            time: getRelativeTime(customer.created_at),
            read: false
          });
        });
      }

      // آخرین پروژه‌ها
      if (projectsRes.data && projectsRes.data.length > 0) {
        const latest = projectsRes.data.slice(0, 2);
        latest.forEach(project => {
          recentNotifications.push({
            id: `project-${project.id}`,
            type: 'info',
            title: 'پروژه جدید',
            message: `پروژه ${project.name} ایجاد شد`,
            time: getRelativeTime(project.created_at),
            read: false
          });
        });
      }

      // آخرین جلسات
      if (meetingsRes.data && meetingsRes.data.length > 0) {
        const upcoming = meetingsRes.data
          .filter(m => new Date(m.date) >= new Date())
          .slice(0, 2);
        upcoming.forEach(meeting => {
          recentNotifications.push({
            id: `meeting-${meeting.id}`,
            type: 'warning',
            title: 'جلسه پیش رو',
            message: `${meeting.title} - ${meeting.date}`,
            time: getRelativeTime(meeting.created_at),
            read: false
          });
        });
      }

      // مرتب‌سازی بر اساس زمان
      recentNotifications.sort((a, b) => {
        // ساده‌سازی شده - در پروژه واقعی باید timestamp مقایسه بشه
        return 0;
      });

      setNotifications(recentNotifications.slice(0, 5));
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  }

  function getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'همین الان';
    if (minutes < 60) return `${minutes} دقیقه پیش`;
    if (hours < 24) return `${hours} ساعت پیش`;
    if (days < 7) return `${days} روز پیش`;
    return 'چند روز پیش';
  }

  // بستن dropdownها با کلیک بیرون
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-amber-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-[hsl(var(--color-border-subtle))]">
      <div className="container-padding h-16 flex items-center justify-between gap-4">
        {/* Left: Menu + Search */}
        <div className="flex items-center gap-3 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-xl transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="hidden md:flex items-center gap-2 bg-[hsl(var(--color-bg-tertiary))] rounded-xl px-4 py-2 flex-1 max-w-md border border-[hsl(var(--color-border-subtle))]">
            <Search className="w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
            <input
              type="text"
              placeholder="جستجو..."
              className="bg-transparent border-none outline-none flex-1 text-sm text-[hsl(var(--color-text))] placeholder:text-[hsl(var(--color-text-tertiary))]"
            />
          </div>
        </div>

        {/* Right: Notifications + User */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <div ref={notificationRef} className="relative">
            <button 
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="relative p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-xl transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white px-1">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {notificationsOpen && (
              <div className="absolute left-0 mt-2 w-80 card-elevated shadow-xl animate-scale-in origin-top-left overflow-hidden">
                <div className="p-4 border-b border-[hsl(var(--color-border-subtle))] flex items-center justify-between">
                  <h4>اعلان‌ها</h4>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-[hsl(var(--color-accent))] hover:underline"
                    >
                      خواندن همه
                    </button>
                  )}
                </div>

                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        onClick={() => markAsRead(notification.id)}
                        className={`
                          w-full p-4 text-right hover:bg-[hsl(var(--color-bg-tertiary))] transition-colors border-b border-[hsl(var(--color-border-subtle))] last:border-0
                          ${!notification.read ? 'bg-[hsl(var(--color-accent))]/5' : ''}
                        `}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <p className="text-sm font-medium">{notification.title}</p>
                              {!notification.read && (
                                <span className="flex-shrink-0 w-2 h-2 bg-[hsl(var(--color-accent))] rounded-full"></span>
                              )}
                            </div>
                            <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1">
                              {notification.time}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <Bell className="w-12 h-12 mx-auto mb-3 text-[hsl(var(--color-text-tertiary))]" />
                      <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                        اعلانی وجود ندارد
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-3 border-t border-[hsl(var(--color-border-subtle))] text-center">
                  <button className="text-sm text-[hsl(var(--color-accent))] hover:underline">
                    مشاهده همه
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div ref={profileRef} className="relative pr-3 border-r border-[hsl(var(--color-border-subtle))]">
            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="hidden sm:block text-right">
                <div className="text-sm font-medium">{user?.name}</div>
                <div className="text-xs text-[hsl(var(--color-text-secondary))]">
                  {user?.role}
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white ring-2 ring-[hsl(var(--color-border))] ring-offset-2 ring-offset-[hsl(var(--color-bg))]">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </div>
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute left-0 mt-2 w-64 card-elevated shadow-xl animate-scale-in origin-top-left overflow-hidden">
                <div className="p-4 border-b border-[hsl(var(--color-border-subtle))]">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white">
                      {user?.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <User className="w-6 h-6" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{user?.name}</p>
                      <p className="text-sm text-[hsl(var(--color-text-secondary))] truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setProfileOpen(false);
                      if (onNavigate) onNavigate('settings');
                    }}
                    className="btn-outline w-full text-sm"
                  >
                    ویرایش پروفایل
                  </button>
                </div>

                <div className="p-2">
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      if (onNavigate) onNavigate('settings');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[hsl(var(--color-bg-tertiary))] transition-colors text-right"
                  >
                    <SettingsIcon className="w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
                    <span>تنظیمات</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      if (onLogout) {
                        onLogout();
                      }
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-right text-red-500"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>خروج</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}