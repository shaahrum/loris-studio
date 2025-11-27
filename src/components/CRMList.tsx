import { useState } from 'react';
import { mockCustomers } from '../data/mockData';
import { Plus, Search, Filter, Eye } from 'lucide-react';
import { Customer } from '../types';

interface CRMListProps {
  onViewCustomer: (customer: Customer) => void;
}

export function CRMList({ onViewCustomer }: CRMListProps) {
  const [customers] = useState(mockCustomers);
  const [filter, setFilter] = useState('all');

  const getStatusBadge = (status: string) => {
    const badges = {
      active: 'badge-success',
      inactive: 'badge-neutral',
      lead: 'badge-info',
      'follow-up': 'badge-warning',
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

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>مشتریان و لیدها</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت مشتریان و فرآیند فروش
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          <span>مشتری جدید</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-2 bg-[hsl(var(--color-bg))] rounded-lg px-4 py-2">
            <Search className="w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
            <input
              type="text"
              placeholder="جستجوی مشتری..."
              className="bg-transparent border-none outline-none flex-1 text-sm"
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
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[hsl(var(--color-bg))]">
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
              {customers.map((customer) => (
                <tr key={customer.id} className="border-t border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-bg))]">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile/Tablet Cards */}
      <div className="lg:hidden space-y-4">
        {customers.map((customer) => (
          <div key={customer.id} className="card p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="mb-1">{customer.name}</h4>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  {customer.company}
                </p>
              </div>
              <button
                onClick={() => onViewCustomer(customer)}
                className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
              >
                <Eye className="w-5 h-5" />
              </button>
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
    </div>
  );
}