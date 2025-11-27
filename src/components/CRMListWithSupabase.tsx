import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Plus, Search, Filter, Eye, Loader2, Trash2, Edit } from 'lucide-react';
import { CustomerModal } from './CustomerModal';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from '../contexts/ToastContext';
import { Customer } from '../types';
import { toJalali } from '../utils/date';

interface CRMListProps {
  onViewCustomer: (customer: Customer) => void;
}

export function CRMListWithSupabase({ onViewCustomer }: CRMListProps) {
  const toast = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>(undefined);
  const [deleteCustomer, setDeleteCustomer] = useState<Customer | undefined>(undefined);

  // بارگذاری مشتریان از Supabase
  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      setLoading(true);
      const { data, error } = await db.customers.getAll();

      if (error) {
        console.error('خطا در بارگذاری:', error);
        throw error;
      }

      // تبدیل داده‌ها به فرمت مورد نیاز
      const formattedCustomers: Customer[] = (data || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        company: item.company || '',
        email: item.email,
        phone: item.phone || '',
        status: item.status || 'lead', // از دیتابیس میاد (اگه باشه)
        stage: item.stage || 'qualification',
        value: item.value || 0, // از دیتابیس میاد (اگه باشه)
        assignedTo: item.assigned_to || 'نامشخص', // از دیتابیس میاد (اگه باشه)
        createdAt: toJalali(new Date(item.created_at)),
        brief: item.brief || item.notes || '', // brief یا notes
        notes: item.notes || '',
      }));

      setCustomers(formattedCustomers);
    } catch (error: any) {
      console.error('Error loading customers:', error);
      toast.error('خطا در بارگذاری مشتریان: ' + (error.message || 'خطای ناشناخته'));
    } finally {
      setLoading(false);
    }
  }

  // حذف مشتری
  async function handleDeleteCustomer(customerId: string, customerName: string) {
    try {
      const { error } = await db.customers.delete(customerId);

      if (error) {
        console.error('خطا در حذف:', error);
        throw error;
      }

      // حذف از state
      setCustomers(customers.filter(c => c.id !== customerId));
      toast.success('مشتری با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting customer:', error);
      toast.error('خطا در حذف مشتری', error.message || 'خطای ناشناخته');
    }
  }

  // فیلتر کردن مشتریان
  const filteredCustomers = customers.filter(customer => {
    const matchesFilter = filter === 'all' || customer.status === filter;
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    const badges = {
      active: 'badge-success',
      inactive: 'badge-neutral',
      lead: 'badge-info',
      'follow-up': 'badge-info',
      reminder: 'badge-warning',
    };
    return badges[status as keyof typeof badges] || 'badge-neutral';
  };

  const getStageBadge = (stage: string) => {
    const badges = {
      qualification: 'badge-info',
      proposal: 'badge-warning',
      negotiation: 'badge-warning',
      closed: 'badge-success',
    };
    return badges[stage as keyof typeof badges] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      active: 'فعال',
      inactive: 'غیرفعال',
      lead: 'لید',
      'follow-up': 'پیگیری',
      reminder: 'یادآوری',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getStageLabel = (stage: string) => {
    const labels = {
      qualification: 'احراز صلاحیت',
      proposal: 'پیشنهاد',
      negotiation: 'مذاکره',
      closed: 'بسته شده',
    };
    return labels[stage as keyof typeof labels] || stage;
  };

  // نمایش Loading
  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری از Supabase...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>مشتریان و لیدها</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت مشتریان و فرآیند فروش • {filteredCustomers.length} مشتری
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => {
          setEditingCustomer(undefined);
          setIsModalOpen(true);
        }}>
          <Plus className="w-5 h-5" />
          <span>مشتری جدید</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-2 bg-[hsl(var(--color-bg-tertiary))] rounded-xl px-4 py-2 border border-[hsl(var(--color-border-subtle))]">
            <Search className="w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
            <input
              type="text"
              placeholder="جستجوی مشتری..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none flex-1 text-sm text-[hsl(var(--color-text))] placeholder:text-[hsl(var(--color-text-tertiary))]"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field min-w-[150px]"
            >
              <option value="all">همه</option>
              <option value="active">فعال</option>
              <option value="lead">لید</option>
              <option value="inactive">غیرفعال</option>
              <option value="follow-up">پیگیری</option>
              <option value="reminder">یادآوری</option>
            </select>
            <button className="btn-outline flex items-center gap-2">
              <Filter className="w-5 h-5" />
              <span className="hidden sm:inline">فیلتر</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full">
            <thead className="bg-[hsl(var(--color-bg-secondary))]">
              <tr>
                <th className="px-6 py-4 text-right">نام</th>
                <th className="px-6 py-4 text-right">شرکت</th>
                <th className="px-6 py-4 text-right">ایمیل</th>
                <th className="px-6 py-4 text-right">تلفن</th>
                <th className="px-6 py-4 text-right">وضعیت</th>
                <th className="px-6 py-4 text-right">مرحله</th>
                <th className="px-6 py-4 text-right">ارزش</th>
                <th className="px-6 py-4 text-right">مسئول</th>
                <th className="px-6 py-4 text-right">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="border-t border-[hsl(var(--color-border-subtle))] hover:bg-[hsl(var(--color-bg-secondary))] transition-colors">
                  <td className="px-6 py-4">{customer.name}</td>
                  <td className="px-6 py-4">{customer.company}</td>
                  <td className="px-6 py-4 text-sm text-[hsl(var(--color-text-secondary))]">
                    {customer.email}
                  </td>
                  <td className="px-6 py-4 text-sm">{customer.phone}</td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getStatusBadge(customer.status)}`}>
                      {getStatusLabel(customer.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getStageBadge(customer.stage)}`}>
                      {getStageLabel(customer.stage)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {customer.value ? `${(customer.value / 1000000).toFixed(0)} م` : '-'}
                  </td>
                  <td className="px-6 py-4">{customer.assignedTo}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => onViewCustomer(customer)}
                      className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setDeleteCustomer(customer)}
                      className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingCustomer(customer);
                        setIsModalOpen(true);
                      }}
                      className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile/Tablet Cards */}
      <div className="lg:hidden space-y-4">
        {filteredCustomers.map((customer) => (
          <div key={customer.id} className="card p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="mb-1">{customer.name}</h4>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  {customer.company}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onViewCustomer(customer)}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setDeleteCustomer(customer)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setEditingCustomer(customer);
                    setIsModalOpen(true);
                  }}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                >
                  <Edit className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[hsl(var(--color-text-secondary))]">وضعیت:</span>
                <span className={`badge ${getStatusBadge(customer.status)}`}>
                  {getStatusLabel(customer.status)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--color-text-secondary))]">مرحله:</span>
                <span className={`badge ${getStageBadge(customer.stage)}`}>
                  {getStageLabel(customer.stage)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--color-text-secondary))]">ارزش:</span>
                <span>{customer.value ? `${(customer.value / 1000000).toFixed(0)} میلیون` : '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--color-text-secondary))]">مسئول:</span>
                <span>{customer.assignedTo}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredCustomers.length === 0 && !loading && (
        <div className="card p-12 text-center">
          <p className="text-[hsl(var(--color-text-secondary))]">
            هیچ مشتریی یافت نشد
          </p>
        </div>
      )}

      {/* Customer Modal */}
      <CustomerModal
        isOpen={isModalOpen}
        customer={editingCustomer}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCustomer(undefined);
        }}
        onSuccess={loadCustomers}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteCustomer !== undefined}
        title="حذف مشتری"
        message={`آیا مطمئن هستید که می‌خواهید "${deleteCustomer?.name}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteCustomer) {
            handleDeleteCustomer(deleteCustomer.id, deleteCustomer.name);
          }
          setDeleteCustomer(undefined);
        }}
        onCancel={() => setDeleteCustomer(undefined)}
      />
    </div>
  );
}