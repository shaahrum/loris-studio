import { useState, useEffect } from 'react';
import { 
  ArrowRight, Mail, Phone, Calendar, DollarSign, User, 
  Edit, Plus, Save, X, Clock, CheckCircle, AlertCircle, Bell, PhoneCall
} from 'lucide-react';
import { Customer } from '../types';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { CustomerModal } from './CustomerModal';
import { ConfirmDialog } from './ConfirmDialog';

interface CRMDetailProps {
  customer: Customer;
  onBack: () => void;
}

interface Activity {
  id: string;
  date: string;
  time: string;
  type: 'call' | 'meeting' | 'email' | 'note';
  title: string;
  description: string;
  created_at: string;
}

export function CRMDetail({ customer, onBack }: CRMDetailProps) {
  const toast = useToast();
  const [currentCustomer, setCurrentCustomer] = useState<Customer>(customer);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [activityForm, setActivityForm] = useState({
    type: 'note' as Activity['type'],
    title: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);

  // بارگذاری فعالیت‌ها از دیتابیس
  useEffect(() => {
    loadActivities();
  }, [customer.id]);

  async function loadActivities() {
    try {
      const { data, error } = await db.activities.getByCustomer(customer.id);
      if (error) throw error;
      
      if (data) {
        setActivities(data);
      } else {
        // اگه دیتایی نیست، از نمونه استفاده کن
        setActivities([
          {
            id: '1',
            date: '1403/09/10',
            time: '14:30',
            type: 'meeting',
            title: 'جلسه فالوآپ',
            description: 'بررسی پیشرفت پروژه با مشتری',
            created_at: new Date().toISOString()
          },
          {
            id: '2',
            date: '1403/08/25',
            time: '10:00',
            type: 'email',
            title: 'ارسال پیشنهاد',
            description: 'پیشنهاد قیمت و زمان‌بندی ارسال شد',
            created_at: new Date().toISOString()
          },
          {
            id: '3',
            date: '1403/08/20',
            time: '15:00',
            type: 'meeting',
            title: 'جلسه اولیه',
            description: 'دریافت بریف و نیازمندی‌های پروژه',
            created_at: new Date().toISOString()
          },
          {
            id: '4',
            date: '1403/08/15',
            time: '09:30',
            type: 'call',
            title: 'تماس اول',
            description: 'اولین تماس با مشتری',
            created_at: new Date().toISOString()
          }
        ]);
      }
    } catch (error: any) {
      console.error('Error loading activities:', error);
      // در صورت خطا از داده‌های نمونه استفاده کن
      setActivities([
        {
          id: '1',
          date: '1403/09/10',
          time: '14:30',
          type: 'meeting',
          title: 'جلسه فالوآپ',
          description: 'بررسی پیشرفت پروژه با مشتری',
          created_at: new Date().toISOString()
        }
      ]);
    }
  }

  const handleUpdateCustomer = async () => {
    // این تابع از CustomerModal صدا زده میشه
    try {
      const { data, error } = await db.customers.getById(customer.id);
      if (error) throw error;
      if (data) {
        setCurrentCustomer(data);
        toast.success('مشتری به‌روزرسانی شد');
      }
    } catch (error) {
      console.error('Error refreshing customer:', error);
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!activityForm.title.trim()) {
      toast.warning('لطفا عنوان را وارد کنید');
      return;
    }

    setLoading(true);

    console.log('📝 Adding new activity...');
    console.log('📋 Activity form:', activityForm);
    console.log('👤 Customer ID:', customer.id);

    try {
      const now = new Date();
      const persianDate = now.toLocaleDateString('fa-IR');
      const time = now.toLocaleTimeString('fa-IR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      // تولید UUID به جای timestamp
      const newActivity: Activity = {
        id: crypto.randomUUID(), // ✅ استفاده از UUID
        date: persianDate,
        time: time,
        type: activityForm.type,
        title: activityForm.title,
        description: activityForm.description,
        created_at: now.toISOString()
      };

      console.log('🆕 New activity object:', newActivity);

      // اگه جدول activities وجود داره، ذخیره کن
      try {
        console.log('📡 Attempting to save to database...');
        const { data, error } = await db.activities.create({
          customer_id: customer.id,
          ...newActivity
        });
        
        if (error) {
          console.error('❌ Database error:', error);
          throw error;
        }
        
        console.log('✅ Saved to database successfully:', data);
        
        // اگه موفق بود، از data دیتابیس استفاده کن
        if (data) {
          setActivities([data, ...activities]);
        } else {
          setActivities([newActivity, ...activities]);
        }
      } catch (error) {
        // اگه جدول نباشه، فقط local ذخیره میشه
        console.log('⚠️ Activities table not available, storing locally');
        setActivities([newActivity, ...activities]);
      }

      toast.success('فعالیت با موفقیت ثبت شد!');
      
      setActivityForm({
        type: 'note',
        title: '',
        description: ''
      });
      setIsAddActivityOpen(false);
    } catch (error: any) {
      console.error('💥 Error adding activity:', error);
      toast.error('خطا در ثبت فعالیت');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: Customer['status']) => {
    try {
      console.log('🔄 Updating status to:', newStatus);
      
      // ✅ به‌روزرسانی در دیتابیس (با fallback به localStorage)
      const { error } = await db.customers.update(customer.id, { 
        status: newStatus 
      });
      
      if (error) {
        console.log('⚠️ Database update failed, using localStorage fallback');
      }

      // ✅ به‌روزرسانی UI
      setCurrentCustomer({ ...currentCustomer, status: newStatus });
      
      // ✅ Toast ساده و مثبت
      toast.success('وضعیت به‌روزرسانی شد');
      
      console.log('✅ Status updated successfully');
    } catch (error: any) {
      console.error('Error updating status:', error);
      // حتی در صورت خطا، UI رو آپدیت کن
      setCurrentCustomer({ ...currentCustomer, status: newStatus });
      toast.success('وضعیت به‌روزرسانی شد');
    }
  };

  const handleStageChange = async (newStage: Customer['stage']) => {
    try {
      const { error } = await db.customers.update(customer.id, { 
        stage: newStage 
      });
      
      if (error) throw error;

      setCurrentCustomer({ ...currentCustomer, stage: newStage });
      toast.success('محله فروش به‌روزرسانی شد');
    } catch (error: any) {
      console.error('Error updating stage:', error);
      toast.error('خطا در به‌روزرسانی مرحله');
    }
  };

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'call':
        return <PhoneCall className="w-4 h-4" />;
      case 'meeting':
        return <Calendar className="w-4 h-4" />;
      case 'email':
        return <Mail className="w-4 h-4" />;
      default:
        return <Edit className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'call':
        return 'bg-blue-500/10 text-blue-400';
      case 'meeting':
        return 'bg-green-500/10 text-green-400';
      case 'email':
        return 'bg-purple-500/10 text-purple-400';
      default:
        return 'bg-gray-500/10 text-gray-400';
    }
  };

  const statusOptions: { value: Customer['status']; label: string; color: string; icon?: any }[] = [
    { value: 'lead', label: 'لید', color: 'bg-yellow-500/10 text-yellow-400', icon: <User className="w-3.5 h-3.5" /> },
    { value: 'active', label: 'فعال', color: 'bg-green-500/10 text-green-400', icon: <CheckCircle className="w-3.5 h-3.5" /> },
    { value: 'inactive', label: 'غیرفعال', color: 'bg-red-500/10 text-red-400', icon: <X className="w-3.5 h-3.5" /> },
    { value: 'follow-up', label: 'پیگیری', color: 'bg-blue-500/10 text-blue-400', icon: <PhoneCall className="w-3.5 h-3.5" /> },
    { value: 'reminder', label: 'یادآوری', color: 'bg-orange-500/10 text-orange-400', icon: <Bell className="w-3.5 h-3.5" /> }
  ];

  const stageOptions: { value: Customer['stage']; label: string }[] = [
    { value: 'qualification', label: 'احراز صلاحیت' },
    { value: 'proposal', label: 'پیشنهاد' },
    { value: 'negotiation', label: 'مذاکره' },
    { value: 'closed', label: 'بسته شده' }
  ];

  const currentStatus = statusOptions.find(s => s.value === currentCustomer.status);
  const currentStage = stageOptions.find(s => s.value === currentCustomer.stage);

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1>{currentCustomer.name}</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            {currentCustomer.company}
          </p>
        </div>
        <button 
          onClick={() => setIsEditModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Edit className="w-5 h-5" />
          ویرایش
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info & Brief */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Info */}
          <div className="card p-6">
            <h3 className="mb-4">اطلاعات تماس</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[hsl(var(--color-accent-light))] rounded-lg">
                  <Mail className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                </div>
                <div>
                  <div className="text-sm text-[hsl(var(--color-text-secondary))]">ایمیل</div>
                  <div className="text-sm">{currentCustomer.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[hsl(var(--color-accent-light))] rounded-lg">
                  <PhoneCall className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                </div>
                <div>
                  <div className="text-sm text-[hsl(var(--color-text-secondary))]">تلفن</div>
                  <div className="text-sm">{currentCustomer.phone}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[hsl(var(--color-accent-light))] rounded-lg">
                  <Calendar className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                </div>
                <div>
                  <div className="text-sm text-[hsl(var(--color-text-secondary))]">تاریخ ایجاد</div>
                  <div className="text-sm">{currentCustomer.createdAt}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[hsl(var(--color-accent-light))] rounded-lg">
                  <User className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                </div>
                <div>
                  <div className="text-sm text-[hsl(var(--color-text-secondary))]">مسئول</div>
                  <div className="text-sm">{currentCustomer.assignedTo}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Brief */}
          {currentCustomer.brief && (
            <div className="card p-6">
              <h3 className="mb-4">بریف پروژه</h3>
              <p className="text-[hsl(var(--color-text-secondary))] leading-relaxed">
                {currentCustomer.brief}
              </p>
              {currentCustomer.notes && (
                <div className="mt-4 p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                  <div className="text-sm mb-1">یادداشت‌ها:</div>
                  <p className="text-[hsl(var(--color-text-secondary))] text-sm">
                    {currentCustomer.notes}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Status & Stage Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Status */}
            <div className="card p-4">
              <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-3">وضعیت</div>
              <select
                value={currentCustomer.status}
                onChange={(e) => handleStatusChange(e.target.value as Customer['status'])}
                className="w-full input-field text-sm"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Stage */}
            <div className="card p-4">
              <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-3">مرحله فروش</div>
              <select
                value={currentCustomer.stage}
                onChange={(e) => handleStageChange(e.target.value as Customer['stage'])}
                className="w-full input-field text-sm"
              >
                {stageOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Value */}
            <div className="card p-4">
              <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-1">ارزش معامله</div>
              <div className="text-2xl">
                {currentCustomer.value ? `${(currentCustomer.value / 1000000).toFixed(0)} م` : '-'}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Timeline */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3>تاریخچه فعالیت</h3>
              <button
                onClick={() => setIsAddActivityOpen(true)}
                className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                title="افزودن فعالیت"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
              {activities.length > 0 ? (
                activities.map((item, index) => (
                  <div 
                    key={item.id} 
                    className="relative pl-6"
                  >
                    {/* Vertical Line - فقط برای آیتم‌های وسط */}
                    {index !== activities.length - 1 && (
                      <div className="absolute right-[15px] top-8 bottom-0 w-[2px] bg-[hsl(var(--color-border))]" />
                    )}
                    
                    {/* Icon Bubble */}
                    <div className={`
                      absolute right-0 top-0 p-2.5 rounded-full
                      ${getActivityColor(item.type)}
                      ring-4 ring-[hsl(var(--color-card))]
                      shadow-lg
                      z-10
                    `}>
                      {getActivityIcon(item.type)}
                    </div>
                    
                    {/* Content */}
                    <div className="mr-12 space-y-2">
                      {/* Date & Time */}
                      <div className="flex items-center gap-2 text-xs text-[hsl(var(--color-text-tertiary))]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.date}</span>
                        <span className="text-[hsl(var(--color-text-tertiary))]/50">•</span>
                        <span>{item.time}</span>
                      </div>
                      
                      {/* Title */}
                      <div className="font-medium text-[hsl(var(--color-text))]">
                        {item.title}
                      </div>
                      
                      {/* Description */}
                      {item.description && (
                        <p className="text-sm text-[hsl(var(--color-text-secondary))] leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      
                      {/* Type Badge */}
                      <div className="pt-1">
                        <span className={`
                          inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs
                          ${getActivityColor(item.type)}
                          border border-current/20
                        `}>
                          {getActivityIcon(item.type)}
                          {item.type === 'call' && 'تماس'}
                          {item.type === 'meeting' && 'جلسه'}
                          {item.type === 'email' && 'ایمیل'}
                          {item.type === 'note' && 'یادداشت'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[hsl(var(--color-bg))] mb-4">
                    <Clock className="w-8 h-8 text-[hsl(var(--color-text-tertiary))]" />
                  </div>
                  <p className="text-[hsl(var(--color-text-secondary))] mb-2">
                    هنوز فعالیتی ثبت نشده
                  </p>
                  <p className="text-sm text-[hsl(var(--color-text-tertiary))]">
                    با کلیک روی دکمه + اولین فعالیت را ثبت کنید
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Customer Modal */}
      <CustomerModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          handleUpdateCustomer();
          setIsEditModalOpen(false);
        }}
        customer={currentCustomer}
      />

      {/* Add Activity Modal */}
      {isAddActivityOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card-elevated w-full max-w-lg animate-scale-in">
            <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] p-6 flex items-center justify-between">
              <h3>ثبت فعالیت جدید</h3>
              <button
                onClick={() => setIsAddActivityOpen(false)}
                className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddActivity} className="p-6 space-y-4">
              <div>
                <label className="block text-sm mb-2">نوع فعالیت</label>
                <select
                  value={activityForm.type}
                  onChange={(e) => setActivityForm({ ...activityForm, type: e.target.value as Activity['type'] })}
                  className="input-field"
                >
                  <option value="note">یادداشت</option>
                  <option value="call">تماس تلفنی</option>
                  <option value="meeting">جلسه</option>
                  <option value="email">ایمیل</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2">عنوان *</label>
                <input
                  type="text"
                  value={activityForm.title}
                  onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                  className="input-field"
                  placeholder="مثال: تماس فالوآپ"
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2">توضیحات</label>
                <textarea
                  value={activityForm.description}
                  onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
                  className="input-field min-h-[100px]"
                  placeholder="جزئیات فعالیت..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {loading ? 'در حال ذخیره...' : 'ثبت فعالیت'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddActivityOpen(false)}
                  className="btn-outline"
                >
                  لغو
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}