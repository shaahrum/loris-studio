import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Plus, FileText, DollarSign, TrendingUp, Loader2, Image as ImageIcon, Edit, Trash2, Calendar, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '../contexts/ToastContext';
import { toJalali } from '../utils/date';
import { PaymentModal } from './PaymentModal';
import { ContractModal } from './ContractModal';
import { ConfirmDialog } from './ConfirmDialog';
import { deleteContractFile } from '../lib/storage';

export function FinanceWithSupabase() {
  const toast = useToast();
  const [contracts, setContracts] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<any>(undefined);
  const [editingContract, setEditingContract] = useState<any>(undefined);
  const [deletePayment, setDeletePayment] = useState<any>(undefined);
  const [deleteContract, setDeleteContract] = useState<any>(undefined);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [contractsRes, paymentsRes, projectsRes] = await Promise.all([
        db.contracts.getAll(),
        db.payments.getAll(),
        db.projects.getAll()
      ]);

      if (contractsRes.error && contractsRes.error.code !== 'PGRST116') {
        console.error('Error loading contracts:', contractsRes.error);
      }
      
      if (paymentsRes.error && paymentsRes.error.code !== 'PGRST116') {
        console.error('Error loading payments:', paymentsRes.error);
      }

      setContracts(contractsRes.data || []);
      setPayments(paymentsRes.data || []);
      setProjects(projectsRes.data || []);
      
      console.log('✅ Loaded payments:', paymentsRes.data);
    } catch (error: any) {
      console.error('Error loading finance data:', error);
      // فقط اگه خطای واقعی بود نمایش بده
      if (error.message && !error.message.includes('does not exist')) {
        toast.error('خطا در بارگذاری اطلاعات مالی', error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDeletePayment(paymentId: string) {
    try {
      const { error } = await db.payments.delete(paymentId);
      if (error) throw error;
      
      // حذف از localStorage
      const storedPayments = localStorage.getItem('loris_payments_extended');
      if (storedPayments) {
        try {
          const paymentsExt = JSON.parse(storedPayments);
          delete paymentsExt[paymentId];
          localStorage.setItem('loris_payments_extended', JSON.stringify(paymentsExt));
        } catch (e) {
          console.error('Error removing from localStorage:', e);
        }
      }
      
      setPayments(payments.filter(p => p.id !== paymentId));
      toast.success('پرداخت با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting payment:', error);
      toast.error('خطا در حذف پرداخت', error.message);
    }
  }

  async function handleDeleteContract(contractId: string) {
    try {
      // پیدا کردن قرارداد برای حذف فایل
      const contract = contracts.find(c => c.id === contractId);
      
      // حذف قرارداد از دیتابیس
      const { error } = await db.contracts.delete(contractId);
      if (error) throw error;
      
      // حذف فایل از Storage (اگه وجود داشت)
      if (contract?.file_url) {
        await deleteContractFile(contract.file_url);
      }
      
      setContracts(contracts.filter(c => c.id !== contractId));
      toast.success('قرارداد با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting contract:', error);
      toast.error('خطا در حذف قرارداد', error.message);
    }
  }

  const revenueData = [
    { month: 'فروردین', value: 450 },
    { month: 'اردیبهشت', value: 380 },
    { month: 'خرداد', value: 520 },
    { month: 'تیر', value: 490 },
    { month: 'مرداد', value: 650 },
    { month: 'شهریور', value: 720 },
  ];

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: 'badge-neutral',
      sent: 'badge-info',
      signed: 'badge-success',
      expired: 'badge-danger',
      pending: 'badge-warning',
      completed: 'badge-success',
      paid: 'badge-success',
      overdue: 'badge-danger',
      failed: 'badge-danger',
      refunded: 'badge-neutral',
    };
    return badges[status as keyof typeof badges] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      draft: 'پیش‌نویس',
      sent: 'ارسال شده',
      signed: 'امضا شده',
      expired: 'منقضی',
      pending: 'در انتظار',
      completed: 'تکمیل شده',
      paid: 'پرداخت شده',
      overdue: 'معوقه',
      failed: 'ناموفق',
      refunded: 'بازگشت داده شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const totalRevenue = payments
    .filter(p => p.status === 'completed' || p.status === 'paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const activeContracts = contracts.filter(c => c.status === 'signed').length;
  const pendingPayments = payments.filter(p => p.status === 'pending').length;

  // Helper function to get project name by ID
  const getProjectName = (projectId: string) => {
    if (!projectId) return 'عمومی';
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'نامشخص';
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری اطلاعات مالی...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div>
        <h1>قراردادها و امور مالی</h1>
        <p className="text-[hsl(var(--color-text-secondary))] mt-1">
          مدیریت قراردادها و پرداخت‌ها
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
              <DollarSign className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">کل درآمد</div>
              <div className="text-2xl">{(totalRevenue / 1000000).toFixed(0)} میلیون</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">قراردادهای فعال</div>
              <div className="text-2xl">{activeContracts}</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30">
              <TrendingUp className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">پرداخت‌های معلق</div>
              <div className="text-2xl">{pendingPayments}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="card p-6">
        <h3 className="mb-4">نمودار درآمد (میلیون تومان)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--color-border))" />
            <XAxis dataKey="month" stroke="hsl(var(--color-text-secondary))" />
            <YAxis stroke="hsl(var(--color-text-secondary))" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--color-card))',
                border: '1px solid hsl(var(--color-border))',
                borderRadius: '12px',
              }}
            />
            <Bar dataKey="value" fill="hsl(var(--color-accent))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Contracts */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <h3>قراردادها</h3>
          <button 
            onClick={() => {
              setEditingContract(undefined);
              setIsContractModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>قرارداد جدید</span>
          </button>
        </div>
        
        {contracts.length > 0 ? (
          <div className="space-y-3">
            {contracts.map((contract) => (
              <div key={contract.id} className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="text-lg">{contract.title}</span>
                      <span className={`badge ${getStatusBadge(contract.status)}`}>
                        {getStatusLabel(contract.status)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4 flex-wrap text-sm text-[hsl(var(--color-text-secondary))]">
                      <span>مشتری: {contract.customer_name}</span>
                      <span className="text-[hsl(var(--color-accent))]">
                        {(contract.amount / 1000000).toFixed(1)} میلیون تومان
                      </span>
                      {contract.start_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {toJalali(contract.start_date)}
                          {contract.end_date && ` - ${toJalali(contract.end_date)}`}
                        </span>
                      )}
                    </div>
                    
                    {contract.description && (
                      <p className="text-sm text-[hsl(var(--color-text-secondary))] mt-2">
                        {contract.description}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {contract.file_url && (
                      <button
                        onClick={() => window.open(contract.file_url, '_blank')}
                        className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-accent))]"
                        title="دانلود فایل"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditingContract(contract);
                        setIsContractModalOpen(true);
                      }}
                      className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                      title="ویرایش"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteContract(contract)}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
            <p className="text-[hsl(var(--color-text-secondary))] mb-4">هنوز قراردادی ثبت نشده</p>
            <button 
              onClick={() => {
                setEditingContract(undefined);
                setIsContractModalOpen(true);
              }}
              className="btn-primary mx-auto"
            >
              ثبت اولین قرارداد
            </button>
          </div>
        )}
      </div>

      {/* Payments */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <h3>پرداخت‌ها</h3>
          <button 
            onClick={() => {
              setEditingPayment(undefined);
              setIsPaymentModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>پرداخت جدید</span>
          </button>
        </div>
        
        {payments.length > 0 ? (
          <div className="space-y-3">
            {payments.map((payment) => (
              <div key={payment.id} className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="text-lg">{(payment.amount / 1000000).toFixed(1)} میلیون تومان</span>
                      <span className={`badge ${getStatusBadge(payment.status)}`}>
                        {getStatusLabel(payment.status)}
                      </span>
                      {payment.project_id && (
                        <span className="text-sm text-[hsl(var(--color-text-secondary))]">
                          {getProjectName(payment.project_id)}
                        </span>
                      )}
                    </div>
                    
                    {payment.description && (
                      <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-2">
                        {payment.description}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-4 flex-wrap text-sm text-[hsl(var(--color-text-secondary))]">
                      {payment.payment_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {toJalali(payment.payment_date)}
                        </span>
                      )}
                      {payment.due_date && !payment.payment_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          سررسید: {toJalali(payment.due_date)}
                        </span>
                      )}
                      {payment.payment_method && (
                        <span>
                          {payment.payment_method === 'bank_transfer' ? 'انتقال بانکی' :
                           payment.payment_method === 'cash' ? 'نقدی' :
                           payment.payment_method === 'cheque' ? 'چک' :
                           payment.payment_method === 'card' ? 'کارت به کارت' :
                           'پرداخت آنلاین'}
                        </span>
                      )}
                      {payment.invoice_number && (
                        <span>فاکتور: {payment.invoice_number}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {payment.receipt_url && (
                      <button
                        onClick={() => window.open(payment.receipt_url, '_blank')}
                        className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-accent))]"
                        title="مشاهده فیش"
                      >
                        <ImageIcon className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditingPayment(payment);
                        setIsPaymentModalOpen(true);
                      }}
                      className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                      title="ویرایش"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletePayment(payment)}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <DollarSign className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
            <p className="text-[hsl(var(--color-text-secondary))] mb-4">هنوز پرداختی ثبت نشده</p>
            <button 
              onClick={() => {
                setEditingPayment(undefined);
                setIsPaymentModalOpen(true);
              }}
              className="btn-primary mx-auto"
            >
              ثبت اولین پرداخت
            </button>
          </div>
        )}
      </div>

      {/* Contract Modal */}
      <ContractModal
        isOpen={isContractModalOpen}
        onClose={() => {
          setIsContractModalOpen(false);
          setEditingContract(undefined);
        }}
        onSuccess={() => {
          loadData();
          setIsContractModalOpen(false);
          setEditingContract(undefined);
        }}
        contract={editingContract}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setEditingPayment(undefined);
        }}
        onSuccess={() => {
          loadData();
          setIsPaymentModalOpen(false);
          setEditingPayment(undefined);
        }}
        payment={editingPayment}
      />

      {/* Confirm Delete Contract Dialog */}
      <ConfirmDialog
        isOpen={deleteContract !== undefined}
        title="حذف قرارداد"
        message={`آیا مطمئن هستید که می‌خواهید قرارداد "${deleteContract?.title}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteContract) {
            handleDeleteContract(deleteContract.id);
          }
          setDeleteContract(undefined);
        }}
        onCancel={() => setDeleteContract(undefined)}
      />

      {/* Confirm Delete Payment Dialog */}
      <ConfirmDialog
        isOpen={deletePayment !== undefined}
        title="حذف پرداخت"
        message={`آیا مطمئن هستید که می‌خواهید این پرداخت به مبلغ ${deletePayment ? (deletePayment.amount / 1000000).toFixed(1) : ''} میلیون تومان را حذف کنید؟`}
        onConfirm={() => {
          if (deletePayment) {
            handleDeletePayment(deletePayment.id);
          }
          setDeletePayment(undefined);
        }}
        onCancel={() => setDeletePayment(undefined)}
      />
    </div>
  );
}
