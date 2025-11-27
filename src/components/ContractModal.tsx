import { useState, useEffect } from 'react';
import { X, FileText, DollarSign, Calendar, User, CheckCircle, Upload, File, Loader2 } from 'lucide-react';
import { db } from '../lib/supabase';
import { supabase } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';
import { ensureContractsBucket } from '../lib/storage';

interface ContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  contract?: any;
}

export function ContractModal({ isOpen, onClose, onSuccess, contract }: ContractModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string>('');
  const [formData, setFormData] = useState({
    customer_id: '',
    customer_name: '',
    title: '',
    amount: '',
    start_date: '',
    end_date: '',
    status: 'draft',
    description: '',
  });

  useEffect(() => {
    if (isOpen) {
      loadCustomers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (contract) {
      setFormData({
        customer_id: contract.customer_id || '',
        customer_name: contract.customer_name || '',
        title: contract.title || '',
        amount: contract.amount?.toString() || '',
        start_date: contract.start_date || '',
        end_date: contract.end_date || '',
        status: contract.status || 'draft',
        description: contract.description || '',
      });
      setExistingFileUrl(contract.file_url || '');
      setSelectedFile(null);
    } else {
      setFormData({
        customer_id: '',
        customer_name: '',
        title: '',
        amount: '',
        start_date: '',
        end_date: '',
        status: 'draft',
        description: '',
      });
      setExistingFileUrl('');
      setSelectedFile(null);
    }
  }, [contract, isOpen]);

  async function loadCustomers() {
    try {
      const { data, error } = await db.customers.getAll();
      if (error && error.code !== 'PGRST116') {
        console.error('Error loading customers:', error);
      }
      setCustomers(data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  }

  async function uploadFile(file: File): Promise<string | null> {
    try {
      setUploading(true);
      
      // اطمینان از وجود bucket
      await ensureContractsBucket();
      
      // ساخت نام یونیک برای فایل
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `contracts/${fileName}`;

      // آپلود به Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('loris-contracts')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      // دریافت URL عمومی
      const { data: urlData } = await supabase.storage
        .from('loris-contracts')
        .getPublicUrl(filePath);

      if (urlData?.publicUrl) {
        return urlData.publicUrl;
      }

      return filePath;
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

      // اگه فایل جدید انتخاب شده، آپلود کن
      if (selectedFile) {
        const uploadedUrl = await uploadFile(selectedFile);
        if (uploadedUrl) {
          fileUrl = uploadedUrl;
        }
      }

      const contractData: any = {
        customer_id: formData.customer_id || null,
        customer_name: formData.customer_name,
        title: formData.title,
        amount: parseInt(formData.amount) || 0,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        status: formData.status,
        description: formData.description || null,
        file_url: fileUrl || null,
      };

      if (contract) {
        const { error } = await db.contracts.update(contract.id, contractData);
        if (error) throw error;
        toast.success('قرارداد با موفقیت ویرایش شد');
      } else {
        const { error } = await db.contracts.create(contractData);
        if (error) throw error;
        toast.success('قرارداد با موفقیت ایجاد شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving contract:', error);
      toast.error('خطا در ذخیره قرارداد', error.message || JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // بررسی نوع فایل
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      toast.error('فقط فایل‌های PDF و Word مجاز هستند');
      return;
    }

    // بررسی حجم فایل (حداکثر 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('حجم فایل نباید بیشتر از 10 مگابایت باشد');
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
          <h3 className="m-0">{contract ? 'ویرایش قرارداد' : 'قرارداد جدید'}</h3>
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
            {/* عنوان قرارداد */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>عنوان قرارداد</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                placeholder="مثال: قرارداد طراحی وب‌سایت"
                required
              />
            </div>

            {/* مشتری */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <User className="w-4 h-4" />
                <span>مشتری</span>
              </label>
              {customers.length > 0 ? (
                <select
                  value={formData.customer_id}
                  onChange={(e) => {
                    const customerId = e.target.value;
                    const customer = customers.find(c => c.id === customerId);
                    setFormData({
                      ...formData,
                      customer_id: customerId,
                      customer_name: customer?.name || ''
                    });
                  }}
                  className="input"
                  required
                >
                  <option value="">انتخاب مشتری</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  className="input"
                  placeholder="نام مشتری"
                  required
                />
              )}
            </div>

            {/* مبلغ */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <DollarSign className="w-4 h-4" />
                <span>مبلغ (تومان)</span>
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input"
                placeholder="مثال: 50000000"
                required
              />
              {formData.amount && (
                <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1 mr-1">
                  معادل {(parseInt(formData.amount) / 1000000).toFixed(1)} میلیون تومان
                </p>
              )}
            </div>

            {/* تاریخ شروع و پایان */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Calendar className="w-4 h-4" />
                  <span>تاریخ شروع</span>
                </label>
                <PersianDatePicker
                  value={formData.start_date}
                  onChange={(date) => setFormData({ ...formData, start_date: date })}
                  placeholder="انتخاب تاریخ"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <Calendar className="w-4 h-4" />
                  <span>تاریخ پایان</span>
                </label>
                <PersianDatePicker
                  value={formData.end_date}
                  onChange={(date) => setFormData({ ...formData, end_date: date })}
                  placeholder="انتخاب تاریخ"
                />
              </div>
            </div>

            {/* وضعیت */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <CheckCircle className="w-4 h-4" />
                <span>وضعیت</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input"
              >
                <option value="draft">پیش‌نویس</option>
                <option value="sent">ارسال شده</option>
                <option value="signed">امضا شده</option>
                <option value="expired">منقضی</option>
              </select>
            </div>

            {/* فایل قرارداد */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Upload className="w-4 h-4" />
                <span>فایل قرارداد (PDF یا Word)</span>
              </label>
              
              <div className="space-y-2">
                {/* نمایش فایل موجود */}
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

                {/* نمایش فایل انتخاب شده */}
                {selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <File className="w-5 h-5 text-green-400" />
                      <span className="text-sm">{selectedFile.name}</span>
                      <span className="text-xs text-[hsl(var(--color-text-tertiary))]">
                        ({(selectedFile.size / 1024).toFixed(0)} KB)
                      </span>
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

                {/* دکمه انتخاب فایل */}
                <label className="btn-outline flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{selectedFile || existingFileUrl ? 'تغییر فایل' : 'انتخاب فایل'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-[hsl(var(--color-text-tertiary))]">
                  فرمت‌های مجاز: PDF, Word (حداکثر 10 مگابایت)
                </p>
              </div>
            </div>

            {/* توضیحات */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>توضیحات</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input min-h-[120px]"
                placeholder="جزئیات و شرایط قرارداد..."
                rows={4}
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
              {uploading ? 'در حال آپلود فایل...' : loading ? 'در حال ذخیره...' : contract ? 'ویرایش قرارداد' : 'ایجاد قرارداد'}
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
