import { useState, useEffect } from 'react';
import { X, DollarSign, Calendar, User, FileText, Loader2 } from 'lucide-react';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { PersianDatePicker } from './PersianDatePicker';

interface SalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  salary?: any;
  teamMembers: any[];
}

export function SalaryModal({ isOpen, onClose, onSuccess, salary, teamMembers }: SalaryModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    team_member_id: '',
    member_name: '',
    amount: '',
    bonus: '',
    deductions: '',
    payment_date: '',
    payment_month: '',
    status: 'pending',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (salary) {
        setFormData({
          team_member_id: salary.team_member_id || '',
          member_name: salary.member_name || '',
          amount: salary.amount?.toString() || '',
          bonus: salary.bonus?.toString() || '0',
          deductions: salary.deductions?.toString() || '0',
          payment_date: salary.payment_date || '',
          payment_month: salary.payment_month || '',
          status: salary.status || 'pending',
          notes: salary.notes || '',
        });
      } else {
        // تاریخ و ماه جاری
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        setFormData({
          team_member_id: '',
          member_name: '',
          amount: '',
          bonus: '0',
          deductions: '0',
          payment_date: now.toISOString().split('T')[0],
          payment_month: currentMonth,
          status: 'pending',
          notes: '',
        });
      }
    }
  }, [isOpen, salary]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const salaryData: any = {
        team_member_id: formData.team_member_id || null,
        member_name: formData.member_name,
        amount: parseInt(formData.amount) || 0,
        bonus: parseInt(formData.bonus) || 0,
        deductions: parseInt(formData.deductions) || 0,
        payment_date: formData.payment_date || null,
        payment_month: formData.payment_month,
        status: formData.status,
        notes: formData.notes || null,
      };

      if (salary) {
        const { error } = await db.salaries.update(salary.id, salaryData);
        if (error && error.code === 'PGRST205') {
          // جدول وجود نداره، در localStorage ذخیره کن
          console.log('⚠️ Table salaries not found, using localStorage');
          const saved = localStorage.getItem('loris_salaries');
          const items = saved ? JSON.parse(saved) : [];
          const index = items.findIndex((s: any) => s.id === salary.id);
          if (index !== -1) {
            items[index] = { ...items[index], ...salaryData };
            localStorage.setItem('loris_salaries', JSON.stringify(items));
          }
        } else if (error) {
          throw error;
        }
        toast.success('حقوق با موفقیت ویرایش شد');
      } else {
        const newSalary = { ...salaryData, id: crypto.randomUUID(), created_at: new Date().toISOString() };
        const { error } = await db.salaries.create(newSalary);
        if (error && error.code === 'PGRST205') {
          // جدول وجود نداره، در localStorage ذخیره کن
          console.log('⚠️ Table salaries not found, using localStorage');
          const saved = localStorage.getItem('loris_salaries');
          const items = saved ? JSON.parse(saved) : [];
          items.push(newSalary);
          localStorage.setItem('loris_salaries', JSON.stringify(items));
        } else if (error) {
          throw error;
        }
        toast.success('حقوق با موفقیت ثبت شد');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving salary:', error);
      toast.error('خطا در ذخیره حقوق', error.message || JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  }

  const totalAmount = (parseInt(formData.amount) || 0) + (parseInt(formData.bonus) || 0) - (parseInt(formData.deductions) || 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[hsl(var(--color-border-subtle))] sticky top-0 bg-[hsl(var(--color-bg-secondary))] z-10">
          <h3 className="m-0">{salary ? 'ویرایش حقوق' : 'ثبت حقوق'}</h3>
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
            {/* انتخاب عضو تیم */}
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
                      member_name: member?.name || '',
                      amount: member?.salary?.toString() || formData.amount
                    });
                  }}
                  className="input"
                  required
                >
                  <option value="">انتخاب عضو تیم</option>
                  {teamMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} - {member.role}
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

            {/* ماه حقوق */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Calendar className="w-4 h-4" />
                <span>ماه حقوق</span>
              </label>
              <input
                type="month"
                value={formData.payment_month}
                onChange={(e) => setFormData({ ...formData, payment_month: e.target.value })}
                className="input"
                required
              />
            </div>

            {/* مبلغ حقوق پایه */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <DollarSign className="w-4 h-4" />
                <span>حقوق پایه (تومان)</span>
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input"
                placeholder="مثال: 25000000"
                required
              />
              {formData.amount && (
                <p className="text-xs text-[hsl(var(--color-text-tertiary))] mt-1 mr-1">
                  معادل {(parseInt(formData.amount) / 1000000).toFixed(1)} میلیون تومان
                </p>
              )}
            </div>

            {/* پاداش و کسورات */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>پاداش و اضافه‌کار (تومان)</span>
                </label>
                <input
                  type="number"
                  value={formData.bonus}
                  onChange={(e) => setFormData({ ...formData, bonus: e.target.value })}
                  className="input"
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                  <span>کسورات (تومان)</span>
                </label>
                <input
                  type="number"
                  value={formData.deductions}
                  onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                  className="input"
                  placeholder="0"
                />
              </div>
            </div>

            {/* مبلغ نهایی */}
            <div className="p-4 bg-[hsl(var(--color-accent))]/10 border border-[hsl(var(--color-accent))]/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[hsl(var(--color-text-secondary))]">مبلغ قابل پرداخت:</span>
                <span className="text-xl text-[hsl(var(--color-accent))]">
                  {(totalAmount / 1000000).toFixed(1)} میلیون تومان
                </span>
              </div>
            </div>

            {/* تاریخ پرداخت */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <Calendar className="w-4 h-4" />
                <span>تاریخ پرداخت</span>
              </label>
              <PersianDatePicker
                value={formData.payment_date}
                onChange={(date) => setFormData({ ...formData, payment_date: date })}
                placeholder="انتخاب تاریخ"
              />
            </div>

            {/* وضعیت */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <span>وضعیت پرداخت</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input"
              >
                <option value="pending">در انتظار</option>
                <option value="paid">پرداخت شده</option>
                <option value="delayed">تأخیر</option>
              </select>
            </div>

            {/* یادداشت */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))]">
                <FileText className="w-4 h-4" />
                <span>یادداشت</span>
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input min-h-[100px]"
                placeholder="توضیحات اضافی..."
                rows={3}
              />
            </div>
          </div>

          {/* دکمه‌ها */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 order-1 sm:order-2 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'در حال ذخیره...' : salary ? 'ویرایش حقوق' : 'ثبت حقوق'}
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
