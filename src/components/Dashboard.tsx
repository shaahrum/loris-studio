import { KPICard } from './KPICard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, DollarSign, AlertCircle } from 'lucide-react';

const revenueData = [
  { month: 'فروردین', value: 450 },
  { month: 'اردیبهشت', value: 380 },
  { month: 'خرداد', value: 520 },
  { month: 'تیر', value: 490 },
  { month: 'مرداد', value: 650 },
  { month: 'شهریور', value: 720 },
];

const pipelineData = [
  { name: 'مذاکره', value: 4, color: '#14b8a6' },
  { name: 'پیشنهاد', value: 3, color: '#0ea5e9' },
  { name: 'احراز صلاحیت', value: 5, color: '#f59e0b' },
  { name: 'بسته شده', value: 8, color: '#10b981' },
];

export function Dashboard() {
  return (
    <div className="container-padding py-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1>داشبورد</h1>
        <p className="text-[hsl(var(--color-text-secondary))] mt-1">
          خلاصه‌ای از وضعیت پروژه‌ها، مشتریان و امور مالی
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <KPICard
          title="پروژه‌های فعال"
          value={12}
          change={15}
          trend="up"
          icon="FolderKanban"
        />
        <KPICard
          title="مشتریان جدید"
          value={8}
          change={-5}
          trend="down"
          icon="Users"
        />
        <KPICard
          title="درآمد این ماه"
          value="۷۲۰ میلیون"
          change={12}
          trend="up"
          icon="DollarSign"
        />
        <KPICard
          title="جلسات امروز"
          value={3}
          icon="Calendar"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card-elevated p-6">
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

        {/* Pipeline Chart */}
        <div className="card-elevated p-6">
          <h3 className="mb-6">پایپ‌لاین فروش</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pipelineData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Deadlines & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="card-elevated p-6">
          <div className="flex items-center gap-2 mb-6">
            <AlertCircle className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <h3>ددلاین‌های نزدیک</h3>
          </div>
          <div className="space-y-3">
            {[
              { project: 'اپلیکیشن فروشگاهی پارس', date: '1403/09/20', days: 5 },
              { project: 'ریدیزاین وبسایت نگین', date: '1403/09/25', days: 10 },
              { project: 'سیستم مدیریت انبار سپهر', date: '1403/09/30', days: 15 },
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg-secondary))] rounded-xl border border-[hsl(var(--color-border-subtle))]">
                <div>
                  <div className="mb-1">{item.project}</div>
                  <div className="text-sm text-[hsl(var(--color-text-secondary))]">
                    {item.date}
                  </div>
                </div>
                <div className="badge badge-warning">
                  {item.days} روز
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Payments */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6">
            <DollarSign className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <h3>پرداخت‌های در انتظار</h3>
          </div>
          <div className="space-y-4">
            {[
              { title: 'قسط دوم پروژه پارس', amount: '۵۰ میلیون', date: '1403/09/20', status: 'pending' },
              { title: 'تسویه نهایی سپهر', amount: '۱۶۰ میلیون', date: '1403/09/30', status: 'pending' },
              { title: 'قسط اول نگین', amount: '۶۰ میلیون', date: '1403/10/05', status: 'scheduled' },
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                <div>
                  <div className="mb-1">{item.title}</div>
                  <div className="text-sm text-[hsl(var(--color-text-secondary))]">
                    سررسید: {item.date}
                  </div>
                </div>
                <div className="text-left">
                  <div className="mb-1">{item.amount}</div>
                  <div className={`badge ${item.status === 'pending' ? 'badge-warning' : 'badge-info'}`}>
                    {item.status === 'pending' ? 'در انتظار' : 'برنامه‌ریزی شده'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}