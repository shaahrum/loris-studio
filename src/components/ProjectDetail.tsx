import { useState } from 'react';
import { ArrowRight, Users, Calendar, DollarSign, Clock, CheckCircle, FileText } from 'lucide-react';
import { Project } from '../types';
import { toJalali } from '../utils/date';
import { mockTasks } from '../data/mockData';

interface Props {
  project: Project;
  onBack: () => void;
}

export function ProjectDetail({ project, onBack }: Props) {
  const [activeTab, setActiveTab] = useState('overview');
  const tasks = mockTasks.filter(t => t.projectId === project.id);

  const tabs = [
    { id: 'overview', label: 'بررسی کلی' },
    { id: 'tasks', label: 'تسک‌ها' },
    { id: 'files', label: 'فایل‌ها' },
    { id: 'finance', label: 'مالی' },
  ];

  const getStatusBadge = (status: string) => {
    const badges = {
      planning: 'badge-info',
      'in-progress': 'badge-warning',
      review: 'badge-warning',
      completed: 'badge-success',
      'on-hold': 'badge-neutral',
    };
    return badges[status as keyof typeof badges] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      planning: 'برنامه‌ریزی',
      'in-progress': 'در حال انجام',
      review: 'بررسی',
      completed: 'تکمیل شده',
      'on-hold': 'متوقف',
      todo: 'انجام نشده',
      done: 'انجام شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getTaskStatusBadge = (status: string) => {
    const badges = {
      todo: 'badge-neutral',
      'in-progress': 'badge-warning',
      review: 'badge-info',
      done: 'badge-success',
    };
    return badges[status as keyof typeof badges] || 'badge-neutral';
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      low: 'badge-info',
      medium: 'badge-warning',
      high: 'badge-danger',
    };
    return badges[priority as keyof typeof badges] || 'badge-neutral';
  };

  const getPriorityLabel = (priority: string) => {
    const labels = {
      low: 'کم',
      medium: 'متوسط',
      high: 'بالا',
    };
    return labels[priority as keyof typeof labels] || priority;
  };

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1>{project.name}</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            {project.customer}
          </p>
        </div>
        <span className={`badge ${getStatusBadge(project.status)}`}>
          {getStatusLabel(project.status)}
        </span>
        <button className="btn-primary">ویرایش</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">تاریخ شروع</span>
          </div>
          <div>{toJalali(project.startDate)}</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">تاریخ پایان</span>
          </div>
          <div>{toJalali(project.endDate)}</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">بودجه</span>
          </div>
          <div>{(project.budget / 1000000).toFixed(0)} میلیون</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            <span className="text-sm text-[hsl(var(--color-text-secondary))]">پیشرفت</span>
          </div>
          <div>{project.progress}%</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-3">
          <h3>پیشرفت پروژه</h3>
          <span className="text-2xl">{project.progress}%</span>
        </div>
        <div className="bg-gray-200 rounded-full h-4">
          <div
            className="bg-[hsl(var(--color-accent))] h-4 rounded-full transition-all"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="border-b border-[hsl(var(--color-border))] overflow-x-auto">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  px-6 py-4 border-b-2 transition-colors whitespace-nowrap
                  ${
                    activeTab === tab.id
                      ? 'border-[hsl(var(--color-accent))] text-[hsl(var(--color-accent))]'
                      : 'border-transparent text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="mb-3">توضیحات پروژه</h4>
                <p className="text-[hsl(var(--color-text-secondary))] leading-relaxed">
                  {project.description || 'توضیحاتی برای این پروژه ثبت نشده است.'}
                </p>
              </div>

              <div>
                <h4 className="mb-3">تیم پروژه</h4>
                <div className="flex flex-wrap gap-3">
                  {project.team.map((member, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--color-bg))] rounded-lg"
                    >
                      <div className="w-8 h-8 rounded-full bg-[hsl(var(--color-accent))] flex items-center justify-center text-white text-sm">
                        {member[0]}
                      </div>
                      <span>{member}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-3">تایم‌لاین پروژه</h4>
                <div className="space-y-3">
                  {[
                    { date: project.startDate, event: 'شروع پروژه', status: 'completed' },
                    { date: '1403/09/10', event: 'اتمام فاز طراحی', status: 'completed' },
                    { date: '1403/10/15', event: 'تحویل نسخه بتا', status: 'in-progress' },
                    { date: project.endDate, event: 'تحویل نهایی', status: 'planned' },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 p-4 bg-[hsl(var(--color-bg))] rounded-lg"
                    >
                      <div className={`w-3 h-3 rounded-full mt-2 ${
                        item.status === 'completed' ? 'bg-green-500' :
                        item.status === 'in-progress' ? 'bg-amber-500' :
                        'bg-gray-300'
                      }`} />
                      <div className="flex-1">
                        <div className="mb-1">{item.event}</div>
                        <div className="text-sm text-[hsl(var(--color-text-secondary))]">
                          {item.date}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tasks Tab */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4>تسک‌های پروژه</h4>
                <button className="btn-primary text-sm">تسک جدید</button>
              </div>

              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 bg-[hsl(var(--color-bg))] rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h5 className="mb-1">{task.title}</h5>
                        {task.description && (
                          <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                            {task.description}
                          </p>
                        )}
                      </div>
                      <span className={`badge ${getTaskStatusBadge(task.status)}`}>
                        {getStatusLabel(task.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                        <span>{task.assignedTo}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                        <span>{task.dueDate}</span>
                      </div>
                      <span className={`badge ${getPriorityBadge(task.priority)}`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                    </div>
                  </div>
                ))}

                {tasks.length === 0 && (
                  <div className="text-center py-8 text-[hsl(var(--color-text-secondary))]">
                    تسکی برای این پروژه ثبت نشده است
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Files Tab */}
          {activeTab === 'files' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4>فایل‌های پروژه</h4>
                <button className="btn-primary text-sm">آپلود فایل</button>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'طراحی UI.fig', size: '2.5 MB', date: '1403/09/10' },
                  { name: 'مستندات فنی.pdf', size: '1.2 MB', date: '1403/09/05' },
                  { name: 'قرارداد.pdf', size: '450 KB', date: '1403/08/20' },
                ].map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-8 h-8 text-[hsl(var(--color-accent))]" />
                      <div>
                        <div className="mb-1">{file.name}</div>
                        <div className="text-sm text-[hsl(var(--color-text-secondary))]">
                          {file.size} • {file.date}
                        </div>
                      </div>
                    </div>
                    <button className="btn-outline text-sm">دانلود</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Finance Tab */}
          {activeTab === 'finance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                  <div className="text-sm text-[hsl(var(--color-text-secondary))] mb-1">
                    بودجه کل
                  </div>
                  <div className="text-2xl">
                    {(project.budget / 1000000).toFixed(0)} میلیون
                  </div>
                </div>
                <div className="p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                  <div className="text-sm text-[hsl(var(--color-text-secondary))] mb-1">
                    هزینه شده
                  </div>
                  <div className="text-2xl">
                    {((project.budget * project.progress) / 100 / 1000000).toFixed(0)} میلیون
                  </div>
                </div>
                <div className="p-4 bg-[hsl(var(--color-bg))] rounded-lg">
                  <div className="text-sm text-[hsl(var(--color-text-secondary))] mb-1">
                    باقیمانده
                  </div>
                  <div className="text-2xl">
                    {((project.budget * (100 - project.progress)) / 100 / 1000000).toFixed(0)} میلیون
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-4">پرداخت‌ها</h4>
                <div className="space-y-3">
                  {[
                    { title: 'پیش‌پرداخت', amount: (project.budget * 0.3) / 1000000, status: 'paid' },
                    { title: 'قسط دوم', amount: (project.budget * 0.3) / 1000000, status: 'pending' },
                    { title: 'تسویه نهایی', amount: (project.budget * 0.4) / 1000000, status: 'scheduled' },
                  ].map((payment, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-4 bg-[hsl(var(--color-bg))] rounded-lg"
                    >
                      <div>{payment.title}</div>
                      <div className="flex items-center gap-3">
                        <div>{payment.amount.toFixed(0)} میلیون</div>
                        <span className={`badge ${
                          payment.status === 'paid' ? 'badge-success' :
                          payment.status === 'pending' ? 'badge-warning' :
                          'badge-info'
                        }`}>
                          {payment.status === 'paid' ? 'پرداخت شده' :
                           payment.status === 'pending' ? 'در انتظار' :
                           'برنامه‌ریزی شده'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}