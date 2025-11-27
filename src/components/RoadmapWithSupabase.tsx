import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { 
  Loader2, Calendar, Flag, TrendingUp, CheckCircle2, 
  Clock, AlertCircle, Plus, Filter, Eye
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { toJalali } from '../utils/date';

interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  type: 'project' | 'product' | 'idea' | 'milestone';
  status: string;
  date: Date;
  endDate?: Date;
  color: string;
  icon: string;
  metadata?: any;
}

export function RoadmapWithSupabase() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'timeline' | 'list'>('timeline');

  useEffect(() => {
    loadRoadmapData();
  }, []);

  async function loadRoadmapData() {
    try {
      setLoading(true);

      const [projectsRes, productsRes, ideasRes] = await Promise.all([
        db.projects.getAll(),
        db.products.getAll(),
        db.ideas.getAll(),
      ]);

      const items: TimelineItem[] = [];

      // پروژه‌ها
      const projects = projectsRes.data || [];
      projects.forEach((project: any) => {
        if (project.deadline) {
          items.push({
            id: project.id,
            title: project.name,
            description: project.description,
            type: 'project',
            status: project.status,
            date: new Date(project.deadline),
            color: getProjectColor(project.status),
            icon: 'FolderKanban',
            metadata: project,
          });
        }
      });

      // محصولات
      const products = productsRes.data || [];
      products.forEach((product: any) => {
        if (product.launch_date) {
          items.push({
            id: product.id,
            title: product.name,
            description: product.description,
            type: 'product',
            status: product.status,
            date: new Date(product.launch_date),
            color: getProductColor(product.status),
            icon: 'Package',
            metadata: product,
          });
        }
      });

      // ایده‌های تأیید شده
      const ideas = ideasRes.data || [];
      ideas
        .filter((idea: any) => idea.status === 'approved' || idea.status === 'in-progress')
        .forEach((idea: any) => {
          // تخمین تاریخ بر اساس effort
          const estimatedDate = getEstimatedDate(idea.estimated_effort);
          items.push({
            id: idea.id,
            title: idea.title,
            description: idea.description,
            type: 'idea',
            status: idea.status,
            date: estimatedDate,
            color: '#f59e0b',
            icon: 'Lightbulb',
            metadata: idea,
          });
        });

      // مرتب‌سازی بر اساس تاریخ
      items.sort((a, b) => a.date.getTime() - b.date.getTime());

      setTimelineItems(items);
    } catch (error: any) {
      console.error('Error loading roadmap:', error);
      toast.error('خطا در بارگذاری نقشه راه', error.message);
    } finally {
      setLoading(false);
    }
  }

  function getProjectColor(status: string) {
    const colors: Record<string, string> = {
      'planning': '#6b7280',
      'in-progress': '#0ea5e9',
      'completed': '#10b981',
      'on-hold': '#f59e0b',
      'cancelled': '#ef4444',
    };
    return colors[status] || '#6b7280';
  }

  function getProductColor(status: string) {
    const colors: Record<string, string> = {
      'active': '#10b981',
      'development': '#0ea5e9',
      'coming-soon': '#f59e0b',
      'inactive': '#6b7280',
    };
    return colors[status] || '#6b7280';
  }

  function getEstimatedDate(effort?: string) {
    const now = new Date();
    const months = {
      'low': 1,
      'medium': 3,
      'high': 6,
      'very-high': 12,
    };
    const monthsToAdd = months[effort as keyof typeof months] || 3;
    now.setMonth(now.getMonth() + monthsToAdd);
    return now;
  }

  function getStatusBadge(type: string, status: string) {
    if (type === 'project') {
      const badges: Record<string, string> = {
        'planning': 'badge-neutral',
        'in-progress': 'badge-info',
        'completed': 'badge-success',
        'on-hold': 'badge-warning',
        'cancelled': 'badge-danger',
      };
      return badges[status] || 'badge-neutral';
    } else if (type === 'product') {
      const badges: Record<string, string> = {
        'active': 'badge-success',
        'development': 'badge-info',
        'coming-soon': 'badge-warning',
        'inactive': 'badge-neutral',
      };
      return badges[status] || 'badge-neutral';
    }
    return 'badge-warning';
  }

  function getStatusLabel(type: string, status: string) {
    if (type === 'project') {
      const labels: Record<string, string> = {
        'planning': 'برنامه‌ریزی',
        'in-progress': 'در حال انجام',
        'completed': 'تکمیل شده',
        'on-hold': 'متوقف',
        'cancelled': 'لغو شده',
      };
      return labels[status] || status;
    } else if (type === 'product') {
      const labels: Record<string, string> = {
        'active': 'فعال',
        'development': 'در حال توسعه',
        'coming-soon': 'به زودی',
        'inactive': 'غیرفعال',
      };
      return labels[status] || status;
    } else if (type === 'idea') {
      const labels: Record<string, string> = {
        'approved': 'تأیید شده',
        'in-progress': 'در حال بررسی',
      };
      return labels[status] || status;
    }
    return status;
  }

  function getTypeLabel(type: string) {
    const labels: Record<string, string> = {
      'project': 'پروژه',
      'product': 'محصول',
      'idea': 'ایده',
      'milestone': 'نقطه عطف',
    };
    return labels[type] || type;
  }

  function isOverdue(date: Date) {
    return date < new Date();
  }

  function getDaysUntil(date: Date) {
    const diff = date.getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  }

  const filteredItems = timelineItems.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  // گروه‌بندی بر اساس ماه
  const groupedByMonth: Record<string, TimelineItem[]> = {};
  filteredItems.forEach(item => {
    const monthKey = `${item.date.getFullYear()}-${item.date.getMonth()}`;
    if (!groupedByMonth[monthKey]) {
      groupedByMonth[monthKey] = [];
    }
    groupedByMonth[monthKey].push(item);
  });

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری نقشه راه...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>نقشه راه و برنامه‌ریزی آینده</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            تایم‌لاین پروژه‌ها، محصولات و برنامه‌های آینده • {filteredItems.length} آیتم
          </p>
        </div>
      </div>

      {/* Filters and View Toggle */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-3 flex-wrap">
            <Filter className="w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-[hsl(var(--color-accent))] text-white'
                  : 'bg-[hsl(var(--color-bg-tertiary))] hover:bg-[hsl(var(--color-bg))]'
              }`}
            >
              همه ({timelineItems.length})
            </button>
            <button
              onClick={() => setFilter('project')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'project'
                  ? 'bg-[hsl(var(--color-accent))] text-white'
                  : 'bg-[hsl(var(--color-bg-tertiary))] hover:bg-[hsl(var(--color-bg))]'
              }`}
            >
              پروژه‌ها ({timelineItems.filter(i => i.type === 'project').length})
            </button>
            <button
              onClick={() => setFilter('product')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'product'
                  ? 'bg-[hsl(var(--color-accent))] text-white'
                  : 'bg-[hsl(var(--color-bg-tertiary))] hover:bg-[hsl(var(--color-bg))]'
              }`}
            >
              محصولات ({timelineItems.filter(i => i.type === 'product').length})
            </button>
            <button
              onClick={() => setFilter('idea')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'idea'
                  ? 'bg-[hsl(var(--color-accent))] text-white'
                  : 'bg-[hsl(var(--color-bg-tertiary))] hover:bg-[hsl(var(--color-bg))]'
              }`}
            >
              ایده‌ها ({timelineItems.filter(i => i.type === 'idea').length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('timeline')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'timeline'
                  ? 'bg-[hsl(var(--color-accent))] text-white'
                  : 'bg-[hsl(var(--color-bg-tertiary))] hover:bg-[hsl(var(--color-bg))]'
              }`}
            >
              تایم‌لاین
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'list'
                  ? 'bg-[hsl(var(--color-accent))] text-white'
                  : 'bg-[hsl(var(--color-bg-tertiary))] hover:bg-[hsl(var(--color-bg))]'
              }`}
            >
              لیست
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-2">
            <Flag className="w-6 h-6 text-blue-400" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">کل آیتم‌ها</span>
          </div>
          <div className="text-2xl">{timelineItems.length}</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-6 h-6 text-yellow-400" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">در حال انجام</span>
          </div>
          <div className="text-2xl">
            {timelineItems.filter(i => i.status === 'in-progress' || i.status === 'development').length}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">تکمیل شده</span>
          </div>
          <div className="text-2xl">
            {timelineItems.filter(i => i.status === 'completed' || i.status === 'active').length}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">عقب‌افتاده</span>
          </div>
          <div className="text-2xl">
            {timelineItems.filter(i => isOverdue(i.date) && i.status !== 'completed').length}
          </div>
        </div>
      </div>

      {/* Timeline or List View */}
      {view === 'timeline' ? (
        <div className="space-y-8">
          {Object.keys(groupedByMonth).length > 0 ? (
            Object.keys(groupedByMonth)
              .sort()
              .map((monthKey) => {
                const items = groupedByMonth[monthKey];
                const date = items[0].date;
                const monthName = date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long' });

                return (
                  <div key={monthKey} className="relative">
                    {/* Month Header */}
                    <div className="sticky top-0 z-10 bg-[hsl(var(--color-bg))] py-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[hsl(var(--color-accent))]" />
                        <h3 className="m-0">{monthName}</h3>
                        <div className="flex-1 h-px bg-[hsl(var(--color-border))]" />
                      </div>
                    </div>

                    {/* Timeline Items */}
                    <div className="relative pr-8 space-y-6">
                      {/* Vertical Line */}
                      <div className="absolute right-1 top-0 bottom-0 w-px bg-[hsl(var(--color-border))]" />

                      {items.map((item, index) => {
                        const daysUntil = getDaysUntil(item.date);
                        const overdue = isOverdue(item.date) && item.status !== 'completed';

                        return (
                          <div key={item.id} className="relative">
                            {/* Dot */}
                            <div 
                              className="absolute right-0 top-6 w-3 h-3 rounded-full border-2 border-[hsl(var(--color-bg))]"
                              style={{ backgroundColor: item.color }}
                            />

                            {/* Card */}
                            <div className="card p-5 hover:shadow-lg transition-shadow mr-6">
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="badge badge-neutral text-xs">
                                      {getTypeLabel(item.type)}
                                    </span>
                                    <span className={`badge ${getStatusBadge(item.type, item.status)} text-xs`}>
                                      {getStatusLabel(item.type, item.status)}
                                    </span>
                                    {overdue && (
                                      <span className="badge badge-danger text-xs">عقب‌افتاده</span>
                                    )}
                                  </div>
                                  <h4 className="mb-2">{item.title}</h4>
                                  {item.description && (
                                    <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-2">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                                  <Calendar className="w-4 h-4" />
                                  <span>{toJalali(item.date)}</span>
                                </div>
                                {!overdue && daysUntil >= 0 && (
                                  <div className="text-[hsl(var(--color-text-tertiary))]">
                                    {daysUntil === 0 ? 'امروز' : `${daysUntil} روز دیگر`}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
          ) : (
            <div className="card p-12 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
              <p className="text-[hsl(var(--color-text-secondary))]">
                هنوز برنامه‌ای در نقشه راه ثبت نشده
              </p>
            </div>
          )}
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const daysUntil = getDaysUntil(item.date);
              const overdue = isOverdue(item.date) && item.status !== 'completed';

              return (
                <div key={item.id} className="card p-5 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="badge badge-neutral text-xs">
                          {getTypeLabel(item.type)}
                        </span>
                        <span className={`badge ${getStatusBadge(item.type, item.status)} text-xs`}>
                          {getStatusLabel(item.type, item.status)}
                        </span>
                        {overdue && (
                          <span className="badge badge-danger text-xs">عقب‌افتاده</span>
                        )}
                      </div>
                      <h4 className="mb-2">{item.title}</h4>
                      {item.description && (
                        <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))] mb-1">
                        <Calendar className="w-4 h-4" />
                        <span>{toJalali(item.date)}</span>
                      </div>
                      {!overdue && daysUntil >= 0 && (
                        <div className="text-sm text-[hsl(var(--color-text-tertiary))]">
                          {daysUntil === 0 ? 'امروز' : `${daysUntil} روز دیگر`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="card p-12 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
              <p className="text-[hsl(var(--color-text-secondary))]">
                هیچ آیتمی با این فیلتر یافت نشد
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
