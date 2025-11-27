import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { KPICard } from './KPICard';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { 
  Calendar, DollarSign, AlertCircle, TrendingUp, Users, 
  FolderKanban, Lightbulb, Package, Clock, CheckCircle2,
  ArrowRight, Loader2
} from 'lucide-react';
import { toJalali } from '../utils/date';

export function DashboardWithSupabase() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    projects: { total: 0, active: 0, completed: 0 },
    contracts: { total: 0, active: 0, totalValue: 0 },
    meetings: { today: 0, thisWeek: 0, upcoming: [] as any[] },
    team: { total: 0, active: 0 },
    ideas: { total: 0, new: 0 },
    products: { total: 0, active: 0 },
    payments: { pending: [], upcoming: [] as any[] },
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);

      // بارگذاری داده‌ها به صورت موازی
      const [
        projectsRes,
        contractsRes,
        meetingsRes,
        teamRes,
        ideasRes,
        productsRes,
        paymentsRes,
      ] = await Promise.all([
        db.projects.getAll(),
        db.contracts.getAll(),
        db.meetings.getAll(),
        db.team.getAll(),
        db.ideas.getAll(),
        db.products.getAll(),
        db.payments.getAll(),
      ]);

      // پروژه‌ها
      const projects = projectsRes.data || [];
      const activeProjects = projects.filter((p: any) => p.status === 'in-progress');
      const completedProjects = projects.filter((p: any) => p.status === 'completed');

      // قراردادها
      const contracts = contractsRes.data || [];
      const activeContracts = contracts.filter((c: any) => c.status === 'active');
      const totalContractValue = contracts.reduce((sum: number, c: any) => sum + (c.total_amount || 0), 0);

      // جلسات
      const meetings = meetingsRes.data || [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayMeetings = meetings.filter((m: any) => {
        const meetingDate = new Date(m.date);
        meetingDate.setHours(0, 0, 0, 0);
        return meetingDate.getTime() === today.getTime();
      });
      const upcomingMeetings = meetings
        .filter((m: any) => new Date(m.date) >= new Date())
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5);

      // تیم
      const team = teamRes.data || [];
      const activeTeam = team.filter((t: any) => t.status === 'active');

      // ایده‌ها
      const ideas = ideasRes.data || [];
      const newIdeas = ideas.filter((i: any) => i.status === 'new');

      // محصولات
      const products = productsRes.data || [];
      const activeProducts = products.filter((p: any) => p.status === 'active');

      // پرداخت‌ها
      const payments = paymentsRes.data || [];
      const pendingPayments = payments
        .filter((p: any) => p.status === 'pending')
        .slice(0, 5);
      const upcomingPayments = payments
        .filter((p: any) => p.status === 'scheduled' && new Date(p.due_date) >= new Date())
        .sort((a: any, b: any) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
        .slice(0, 3);

      setStats({
        projects: { 
          total: projects.length, 
          active: activeProjects.length, 
          completed: completedProjects.length 
        },
        contracts: { 
          total: contracts.length, 
          active: activeContracts.length, 
          totalValue: totalContractValue 
        },
        meetings: { 
          today: todayMeetings.length, 
          thisWeek: meetings.filter((m: any) => {
            const meetingDate = new Date(m.date);
            const weekFromNow = new Date();
            weekFromNow.setDate(weekFromNow.getDate() + 7);
            return meetingDate >= new Date() && meetingDate <= weekFromNow;
          }).length,
          upcoming: upcomingMeetings 
        },
        team: { 
          total: team.length, 
          active: activeTeam.length 
        },
        ideas: { 
          total: ideas.length, 
          new: newIdeas.length 
        },
        products: { 
          total: products.length, 
          active: activeProducts.length 
        },
        payments: { 
          pending: pendingPayments, 
          upcoming: upcomingPayments 
        },
      });

      // فعالیت‌های اخیر
      const activities: any[] = [];
      
      // اضافه کردن پروژه‌های اخیر
      projects.slice(0, 3).forEach((p: any) => {
        activities.push({
          type: 'project',
          title: p.name,
          description: `وضعیت: ${getStatusLabel(p.status)}`,
          date: p.created_at,
          icon: 'FolderKanban',
          color: 'text-blue-400',
        });
      });

      // اضافه کردن قراردادهای اخیر
      contracts.slice(0, 2).forEach((c: any) => {
        activities.push({
          type: 'contract',
          title: c.name,
          description: `مبلغ: ${(c.total_amount / 1000000).toFixed(0)}M تومان`,
          date: c.created_at,
          icon: 'DollarSign',
          color: 'text-green-400',
        });
      });

      // اضافه کردن ایده‌های اخیر
      ideas.slice(0, 2).forEach((i: any) => {
        activities.push({
          type: 'idea',
          title: i.title,
          description: `اولویت: ${i.priority}/5`,
          date: i.created_at,
          icon: 'Lightbulb',
          color: 'text-yellow-400',
        });
      });

      // مرتب‌سازی بر اساس تاریخ
      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecentActivity(activities.slice(0, 10));

    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  function getStatusLabel(status: string) {
    const labels: Record<string, string> = {
      'planning': 'برنامه‌ریزی',
      'in-progress': 'در حال انجام',
      'completed': 'تکمیل شده',
      'on-hold': 'متوقف شده',
      'cancelled': 'لغو شده',
    };
    return labels[status] || status;
  }

  function getIconComponent(iconName: string) {
    const icons: Record<string, any> = {
      FolderKanban,
      DollarSign,
      Lightbulb,
      Package,
      Users,
      Calendar,
    };
    return icons[iconName] || AlertCircle;
  }

  // داده برای نمودار پروژه‌ها
  const projectStatusData = [
    { name: 'در حال انجام', value: stats.projects.active, color: '#0ea5e9' },
    { name: 'تکمیل شده', value: stats.projects.completed, color: '#10b981' },
    { name: 'سایر', value: stats.projects.total - stats.projects.active - stats.projects.completed, color: '#6b7280' },
  ].filter(item => item.value > 0);

  // داده برای نمودار ایده‌ها
  const ideasData = [
    { name: 'جدید', value: stats.ideas.new, color: '#f59e0b' },
    { name: 'سایر', value: stats.ideas.total - stats.ideas.new, color: '#6b7280' },
  ].filter(item => item.value > 0);

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری داشبورد...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div>
        <h1>داشبورد</h1>
        <p className="text-[hsl(var(--color-text-secondary))] mt-1">
          خلاصه‌ای جامع از وضعیت پروژه‌ها، قراردادها، تیم و محصولات
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <KPICard
          title="پروژه‌های فعال"
          value={stats.projects.active}
          subtitle={`از ${stats.projects.total} پروژه`}
          icon="FolderKanban"
          trend={stats.projects.active > 0 ? 'up' : 'neutral'}
        />
        <KPICard
          title="قراردادهای فعال"
          value={stats.contracts.active}
          subtitle={`از ${stats.contracts.total} قرارداد`}
          icon="FileText"
          trend={stats.contracts.active > 0 ? 'up' : 'neutral'}
        />
        <KPICard
          title="ارزش کل قراردادها"
          value={`${(stats.contracts.totalValue / 1000000).toFixed(0)}M`}
          subtitle="میلیون تومان"
          icon="DollarSign"
          trend="up"
        />
        <KPICard
          title="جلسات امروز"
          value={stats.meetings.today}
          subtitle={`${stats.meetings.thisWeek} جلسه این هفته`}
          icon="Calendar"
        />
      </div>

      {/* Stats Cards Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <Users className="w-8 h-8 text-[hsl(var(--color-accent))]" />
            <div className="badge badge-success">{stats.team.active} فعال</div>
          </div>
          <div className="text-2xl mb-1">{stats.team.total}</div>
          <div className="text-sm text-[hsl(var(--color-text-secondary))]">اعضای تیم</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <Lightbulb className="w-8 h-8 text-yellow-400" />
            <div className="badge badge-warning">{stats.ideas.new} جدید</div>
          </div>
          <div className="text-2xl mb-1">{stats.ideas.total}</div>
          <div className="text-sm text-[hsl(var(--color-text-secondary))]">ایده‌ها</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <Package className="w-8 h-8 text-purple-400" />
            <div className="badge badge-success">{stats.products.active} فعال</div>
          </div>
          <div className="text-2xl mb-1">{stats.products.total}</div>
          <div className="text-sm text-[hsl(var(--color-text-secondary))]">محصولات</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <CheckCircle2 className="w-8 h-8 text-green-400" />
            <div className="badge badge-info">{stats.projects.completed} تکمیل</div>
          </div>
          <div className="text-2xl mb-1">{((stats.projects.completed / (stats.projects.total || 1)) * 100).toFixed(0)}%</div>
          <div className="text-sm text-[hsl(var(--color-text-secondary))]">نرخ تکمیل</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Status Chart */}
        {projectStatusData.length > 0 && (
          <div className="card p-6">
            <h3 className="mb-6">وضعیت پروژه‌ها</h3>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={projectStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {projectStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Ideas Status */}
        {ideasData.length > 0 && (
          <div className="card p-6">
            <h3 className="mb-6">وضعیت ایده‌ها</h3>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={ideasData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {ideasData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <h3>فعالیت‌های اخیر</h3>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => {
                const Icon = getIconComponent(activity.icon);
                return (
                  <div 
                    key={index} 
                    className="flex items-start gap-3 p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg hover:bg-[hsl(var(--color-bg-tertiary))] transition-colors"
                  >
                    <Icon className={`w-5 h-5 mt-0.5 ${activity.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="mb-1 truncate">{activity.title}</div>
                      <div className="text-sm text-[hsl(var(--color-text-secondary))]">
                        {activity.description}
                      </div>
                    </div>
                    <div className="text-xs text-[hsl(var(--color-text-tertiary))] whitespace-nowrap">
                      {toJalali(new Date(activity.date))}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-[hsl(var(--color-text-secondary))]">
                فعالیتی وجود ندارد
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Meetings & Payments */}
        <div className="space-y-6">
          {/* Upcoming Meetings */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                <h4>جلسات پیش‌رو</h4>
              </div>
              <span className="badge badge-info">{stats.meetings.upcoming.length}</span>
            </div>
            <div className="space-y-2">
              {stats.meetings.upcoming.length > 0 ? (
                stats.meetings.upcoming.slice(0, 3).map((meeting: any) => (
                  <div 
                    key={meeting.id} 
                    className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-sm mb-1">{meeting.title}</div>
                      <div className="text-xs text-[hsl(var(--color-text-secondary))]">
                        {toJalali(new Date(meeting.date))} • {meeting.time}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-sm text-[hsl(var(--color-text-secondary))]">
                  جلسه‌ای برنامه‌ریزی نشده
                </div>
              )}
            </div>
          </div>

          {/* Pending Payments */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                <h4>پرداخت‌های در انتظار</h4>
              </div>
              <span className="badge badge-warning">{stats.payments.pending.length}</span>
            </div>
            <div className="space-y-2">
              {stats.payments.pending.length > 0 ? (
                stats.payments.pending.slice(0, 3).map((payment: any) => (
                  <div 
                    key={payment.id} 
                    className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-secondary))] rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-sm mb-1">{payment.description || 'پرداخت'}</div>
                      <div className="text-xs text-[hsl(var(--color-text-secondary))]">
                        {payment.due_date ? toJalali(new Date(payment.due_date)) : 'بدون تاریخ'}
                      </div>
                    </div>
                    <div className="text-sm text-[hsl(var(--color-accent))]">
                      {(payment.amount / 1000000).toFixed(0)}M
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-sm text-[hsl(var(--color-text-secondary))]">
                  پرداختی در انتظار نیست
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <h3 className="mb-4">دسترسی سریع</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'پروژه جدید', icon: FolderKanban, color: 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20' },
            { label: 'قرارداد جدید', icon: DollarSign, color: 'bg-green-500/10 text-green-400 hover:bg-green-500/20' },
            { label: 'جلسه جدید', icon: Calendar, color: 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20' },
            { label: 'ایده جدید', icon: Lightbulb, color: 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20' },
            { label: 'عضو تیم', icon: Users, color: 'bg-pink-500/10 text-pink-400 hover:bg-pink-500/20' },
            { label: 'محصول جدید', icon: Package, color: 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-colors ${action.color}`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-sm">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
