import { useState, useEffect } from 'react';
import { X, Loader2, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  payment?: any;
  projectId?: string;
}

export function PaymentModal({ isOpen, onClose, onSuccess, payment, projectId }: PaymentModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string>('');
  
  const [formData, setFormData] = useState({
    project_id: '',
    amount: '',
    payment_date: '',
    payment_method: 'bank_transfer',
    status: 'pending',
    description: '',
    invoice_number: '',
    receipt_url: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (!projectId) {
        loadProjects();
      }
      
      if (payment) {
        setFormData({
          project_id: payment.project_id || '',
          amount: payment.amount?.toString() || '',
          payment_date: payment.payment_date || '',
          payment_method: payment.payment_method || 'bank_transfer',
          status: payment.status || 'pending',
          description: payment.description || '',
          invoice_number: payment.invoice_number || '',
          receipt_url: payment.receipt_url || '',
        });
        setReceiptPreview(payment.receipt_url || '');
      } else {
        setFormData({
          project_id: projectId || '',
          amount: '',
          payment_date: new Date().toISOString().split('T')[0],
          payment_method: 'bank_transfer',
          status: 'pending',
          description: '',
          invoice_number: '',
          receipt_url: '',
        });
        setReceiptPreview('');
      }
      setReceiptFile(null);
    }
  }, [isOpen, payment, projectId]);

  async function loadProjects() {
    try {
      const { data, error } = await db.projects.getAll();
      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  }

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // بررسی نوع فایل
    if (!file.type.startsWith('image/')) {
      toast.error('فقط فایل‌های تصویری مجاز هستند');
      return;
    }

    // بررسی حجم فایل (حداکثر 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('حجم فایل نباید بیشتر از 5 مگابایت باشد');
      return;
    }

    setReceiptFile(file);

    // ایجاد پیش‌نمایش
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setReceiptPreview(result);
      setFormData({ ...formData, receipt_url: result });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview('');
    setFormData({ ...formData, receipt_url: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('مبلغ باید بیشتر از صفر باشد');
      return;
    }

    if (!formData.payment_date) {
      toast.error('تاریخ پرداخت الزامی است');
      return;
    }

    try {
      setLoading(true);
      
      // 🎯 فقط فیلدهای اصلی که مطمئناً در جدول payments هستن
      const basePaymentData: any = {
        amount: parseFloat(formData.amount),
        due_date: formData.payment_date, // جدول فعلی due_date داره نه payment_date
        status: formData.status,
      };

      // 📦 ذخیره اطلاعات کامل در localStorage برای نمایش بعدی
      const fullPaymentData = {
        ...basePaymentData,
        project_id: formData.project_id || null,
        payment_date: formData.payment_date,
        payment_method: formData.payment_method,
        description: formData.description,
        invoice_number: formData.invoice_number,
        receipt_url: formData.receipt_url,
      };

      if (payment) {
        // ویرایش
        const { data, error } = await db.payments.update(payment.id, basePaymentData);
        if (error) throw error;
        
        // ذخیره اطلاعات کامل در localStorage
        const storedPayments = localStorage.getItem('loris_payments_extended');
        if (storedPayments) {
          try {
            const paymentsExt = JSON.parse(storedPayments);
            paymentsExt[payment.id] = fullPaymentData;
            localStorage.setItem('loris_payments_extended', JSON.stringify(paymentsExt));
          } catch (e) {
            console.error('Error saving to localStorage:', e);
          }
        } else {
          localStorage.setItem('loris_payments_extended', JSON.stringify({
            [payment.id]: fullPaymentData
          }));
        }
        
        toast.success('پرداخت با موفقیت ویرایش شد');
      } else {
        // ایجاد جدید
        const { data, error } = await db.payments.create(basePaymentData);
        if (error) throw error;
        
        // ذخیره اطلاعات کامل در localStorage
        if (data) {
          const storedPayments = localStorage.getItem('loris_payments_extended');
          if (storedPayments) {
            try {
              const paymentsExt = JSON.parse(storedPayments);
              paymentsExt[data.id] = fullPaymentData;
              localStorage.setItem('loris_payments_extended', JSON.stringify(paymentsExt));
              console.log('✅ Saved payment to localStorage:', { id: data.id, data: fullPaymentData });
            } catch (e) {
              console.error('Error saving to localStorage:', e);
            }
          } else {
            localStorage.setItem('loris_payments_extended', JSON.stringify({
              [data.id]: fullPaymentData
            }));
            console.log('✅ Created new localStorage entry:', { id: data.id, data: fullPaymentData });
          }
        }
        
        toast.success('پرداخت با موفقیت ثبت شد');
        console.info('💡 فیلدهای اضافی (project_id, payment_method, invoice_number, receipt_url) در localStorage ذخیره شدند.');
        console.info('📋 برای استفاده کامل از این فیلدها، فایل /ADD_PAYMENT_FIELDS.sql رو در Supabase اجرا کنید.');
      }
      
      onSuccess();
    } catch (error: any) {
      console.error('Error saving payment:', error);
      toast.error('خطا در ذخیره پرداخت', error.message || 'لطفاً دوباره تلاش کنید');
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
          <h3>{payment ? 'ویرایش پرداخت' : 'ثبت پرداخت جدید'}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* فرم */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* پروژه */}
          {!projectId && (
            <div>
              <label className="block text-sm mb-2">پروژه</label>
              <select
                value={formData.project_id}
                onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                className="input-field"
              >
                <option value="">بدون پروژه (عمومی)</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* مبلغ و تاریخ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                مبلغ (تومان) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input-field"
                placeholder="مثال: 10000000"
                min="0"
                step="1000"
                required
              />
              {formData.amount && parseFloat(formData.amount) > 0 && (
                <p className="text-xs text-[hsl(var(--color-text-secondary))] mt-1">
                  {(parseFloat(formData.amount) / 1000000).toFixed(1)} میلیون تومان
                </p>
              )}
            </div>

            <div>
              <PersianDatePicker
                label="تاریخ پرداخت"
                value={formData.payment_date}
                onChange={(value) => setFormData({ ...formData, payment_date: value })}
                placeholder="انتخاب تاریخ"
                required
              />
            </div>
          </div>

          {/* روش پرداخت و وضعیت */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">روش پرداخت</label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                className="input-field"
              >
                <option value="bank_transfer">انتقال بانکی</option>
                <option value="cash">نقدی</option>
                <option value="cheque">چک</option>
                <option value="card">کارت به کارت</option>
                <option value="online">پرداخت آنلاین</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">وضعیت</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="pending">در انتظار</option>
                <option value="completed">تکمیل شده</option>
                <option value="failed">ناموفق</option>
                <option value="refunded">بازگشت داده شده</option>
              </select>
            </div>
          </div>

          {/* شماره فاکتور */}
          <div>
            <label className="block text-sm mb-2">شماره فاکتور</label>
            <input
              type="text"
              value={formData.invoice_number}
              onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
              className="input-field"
              placeholder="مثال: INV-1403-001"
            />
          </div>

          {/* توضیحات */}
          <div>
            <label className="block text-sm mb-2">توضیحات</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field resize-none"
              rows={3}
              placeholder="توضیحات اضافی درباره پرداخت..."
            />
          </div>

          {/* آپلود فیش پرداخت */}
          <div>
            <label className="block text-sm mb-2">فیش پرداخت</label>
            
            {!receiptPreview ? (
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReceiptUpload}
                  className="hidden"
                  id="receipt-upload"
                />
                <label
                  htmlFor="receipt-upload"
                  className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-[hsl(var(--color-border-subtle))] rounded-lg hover:border-[hsl(var(--color-primary))] hover:bg-[hsl(var(--color-bg-secondary))] transition-all cursor-pointer"
                >
                  <Upload className="w-8 h-8 text-[hsl(var(--color-text-secondary))]" />
                  <div className="text-center">
                    <p className="text-sm">
                      برای آپلود فیش کلیک کنید یا فایل را اینجا رها کنید
                    </p>
                    <p className="text-xs text-[hsl(var(--color-text-secondary))] mt-1">
                      فرمت‌های مجاز: JPG, PNG, GIF - حداکثر 5MB
                    </p>
                  </div>
                </label>
              </div>
            ) : (
              <div className="relative group">
                <img
                  src={receiptPreview}
                  alt="فیش پرداخت"
                  className="w-full h-64 object-contain rounded-lg border border-[hsl(var(--color-border-subtle))] bg-[hsl(var(--color-bg-secondary))]"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRemoveReceipt}
                    className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <label
                    htmlFor="receipt-upload"
                    className="p-3 bg-[hsl(var(--color-primary))] hover:bg-[hsl(var(--color-primary-hover))] text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="hidden"
                    id="receipt-upload"
                  />
                </div>
              </div>
            )}
          </div>

          {/* دکمه‌ها */}
          <div className="flex items-center gap-3 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{payment ? 'ذخیره تغییرات' : 'ثبت پرداخت'}</span>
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
