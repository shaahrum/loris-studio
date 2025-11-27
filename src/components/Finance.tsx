import { useState } from 'react';
import { mockContracts, mockPayments } from '../data/mockData';
import { Plus, FileText, DollarSign, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Finance() {
  const [contracts] = useState(mockContracts);
  const [payments] = useState(mockPayments);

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
      paid: 'badge-success',
      overdue: 'badge-danger',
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
      paid: 'پرداخت شده',
      overdue: 'معوقه',
    };
    return labels[status as keyof typeof labels] || status;
  };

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
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">کل درآمد</div>
              <div className="text-2xl">۷۵۰ میلیون</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-amber-100 rounded-lg">
              <FileText className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">قراردادهای فعال</div>
              <div className="text-2xl">{contracts.filter(c => c.status === 'signed').length}</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">پرداخت‌های در انتظار</div>
              <div className="text-2xl">{payments.filter(p => p.status === 'pending').length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="card p-6">
        <h3 className="mb-6">درآمد ماهانه (میلیون تومان)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="hsl(var(--color-accent))" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Contracts */}
      <div className="card">
        <div className="p-6 border-b border-[hsl(var(--color-border))] flex items-center justify-between">
          <h3>قراردادها</h3>
          <button className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" />
            <span>قرارداد جدید</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[hsl(var(--color-bg))]">
              <tr>
                <th className="px-6 py-4 text-right">عنوان</th>
                <th className="px-6 py-4 text-right">مشتری</th>
                <th className="px-6 py-4 text-right">مبلغ</th>
                <th className="px-6 py-4 text-right">وضعیت</th>
                <th className="px-6 py-4 text-right">تاریخ شروع</th>
                <th className="px-6 py-4 text-right">تاریخ پایان</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <tr key={contract.id} className="border-t border-[hsl(var(--color-border))]">
                  <td className="px-6 py-4">{contract.title}</td>
                  <td className="px-6 py-4">{contract.customer}</td>
                  <td className="px-6 py-4">{(contract.amount / 1000000).toFixed(0)} میلیون</td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getStatusBadge(contract.status)}`}>
                      {getStatusLabel(contract.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">{contract.startDate}</td>
                  <td className="px-6 py-4 text-sm">{contract.endDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payments */}
      <div className="card">
        <div className="p-6 border-b border-[hsl(var(--color-border))]">
          <h3>پرداخت‌ها</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[hsl(var(--color-bg))]">
              <tr>
                <th className="px-6 py-4 text-right">قرارداد</th>
                <th className="px-6 py-4 text-right">مبلغ</th>
                <th className="px-6 py-4 text-right">سررسید</th>
                <th className="px-6 py-4 text-right">تاریخ پرداخت</th>
                <th className="px-6 py-4 text-right">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-t border-[hsl(var(--color-border))]">
                  <td className="px-6 py-4">{payment.contract}</td>
                  <td className="px-6 py-4">{(payment.amount / 1000000).toFixed(0)} میلیون</td>
                  <td className="px-6 py-4 text-sm">{payment.dueDate}</td>
                  <td className="px-6 py-4 text-sm">{payment.paidDate || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getStatusBadge(payment.status)}`}>
                      {getStatusLabel(payment.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
