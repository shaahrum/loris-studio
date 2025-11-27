import { useState } from 'react';
import { mockIdeas } from '../data/mockData';
import { Plus, Lightbulb } from 'lucide-react';

export function Ideas() {
  const [ideas] = useState(mockIdeas);

  const getPriorityBadge = (priority: string) => {
    const badges = {
      low: 'badge-info',
      medium: 'badge-warning',
      high: 'badge-danger',
    };
    return badges[priority as keyof typeof badges] || 'badge-neutral';
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      new: 'badge-info',
      reviewing: 'badge-warning',
      approved: 'badge-success',
      rejected: 'badge-neutral',
    };
    return badges[status as keyof typeof badges] || 'badge-neutral';
  };

  const getPriorityLabel = (priority: string) => {
    const labels = {
      low: 'کم',
      medium: 'متوسط',
      high: 'بالا',
    };
    return labels[priority as keyof typeof labels] || priority;
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      new: 'جدید',
      reviewing: 'در حال بررسی',
      approved: 'تایید شده',
      rejected: 'رد شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>ایده‌ها و نوت‌ها</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            جمع‌آوری و مدیریت ایده‌های تیم
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          <span>ایده جدید</span>
        </button>
      </div>

      {/* Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea) => (
          <div key={idea.id} className="card p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-3 bg-[hsl(var(--color-accent-light))] rounded-lg">
                <Lightbulb className="w-6 h-6 text-[hsl(var(--color-accent))]" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg mb-2">{idea.title}</h3>
                <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-3">
                  {idea.description}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[hsl(var(--color-text-secondary))]">دسته‌بندی:</span>
                <span className="badge badge-neutral">{idea.category}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[hsl(var(--color-text-secondary))]">اولویت:</span>
                <span className={`badge ${getPriorityBadge(idea.priority)}`}>
                  {getPriorityLabel(idea.priority)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[hsl(var(--color-text-secondary))]">وضعیت:</span>
                <span className={`badge ${getStatusBadge(idea.status)}`}>
                  {getStatusLabel(idea.status)}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[hsl(var(--color-border))] flex items-center justify-between text-sm text-[hsl(var(--color-text-secondary))]">
              <span>{idea.createdBy}</span>
              <span>{idea.createdAt}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {ideas.length === 0 && (
        <div className="card p-12 text-center">
          <Lightbulb className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-secondary))] opacity-50" />
          <h3 className="mb-2">هنوز ایده‌ای ثبت نشده</h3>
          <p className="text-[hsl(var(--color-text-secondary))] mb-4">
            اولین ایده خود را اضافه کنید
          </p>
          <button className="btn-primary mx-auto">
            افزودن ایده
          </button>
        </div>
      )}
    </div>
  );
}
