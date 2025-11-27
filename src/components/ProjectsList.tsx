import { useState } from 'react';
import { mockProjects } from '../data/mockData';
import { Plus, List, LayoutGrid, Eye } from 'lucide-react';
import { Project } from '../types';
import { ProjectKanban } from './ProjectKanban';

interface ProjectsListProps {
  onViewProject: (project: Project) => void;
}

export function ProjectsList({ onViewProject }: ProjectsListProps) {
  const [projects] = useState(mockProjects);
  const [view, setView] = useState<'table' | 'kanban'>('table');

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
    };
    return labels[status as keyof typeof labels] || status;
  };

  if (view === 'kanban') {
    return <ProjectKanban projects={projects} onViewProject={onViewProject} onBack={() => setView('table')} />;
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>پروژه‌ها</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت و پیگیری پروژه‌های در حال اجرا
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[hsl(var(--color-bg))] rounded-lg p-1">
            <button
              onClick={() => setView('table')}
              className={`p-2 rounded transition-colors ${view === 'table' ? 'bg-[hsl(var(--color-primary))] text-white shadow-lg shadow-blue-500/30' : 'text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))] hover:bg-[hsl(var(--color-bg-tertiary))]'}`}
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setView('kanban')}
              className={`p-2 rounded transition-colors ${view === 'kanban' ? 'bg-[hsl(var(--color-primary))] text-white shadow-lg shadow-blue-500/30' : 'text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))] hover:bg-[hsl(var(--color-bg-tertiary))]'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
          </div>
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" />
            <span>پروژه جدید</span>
          </button>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[hsl(var(--color-bg))]">
              <tr>
                <th className="px-6 py-4 text-right">نام پروژه</th>
                <th className="px-6 py-4 text-right">مشتری</th>
                <th className="px-6 py-4 text-right">وضعیت</th>
                <th className="px-6 py-4 text-right">پیشرفت</th>
                <th className="px-6 py-4 text-right">تاریخ شروع</th>
                <th className="px-6 py-4 text-right">تاریخ پایان</th>
                <th className="px-6 py-4 text-right">بودجه</th>
                <th className="px-6 py-4 text-right">تیم</th>
                <th className="px-6 py-4 text-right">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-t border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-bg))]">
                  <td className="px-6 py-4">{project.name}</td>
                  <td className="px-6 py-4">{project.customer}</td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getStatusBadge(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div
                          className="bg-[hsl(var(--color-accent))] h-2 rounded-full"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="text-sm">{project.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{project.startDate}</td>
                  <td className="px-6 py-4 text-sm">{project.endDate}</td>
                  <td className="px-6 py-4">{(project.budget / 1000000).toFixed(0)} م</td>
                  <td className="px-6 py-4">
                    <div className="flex -space-x-2">
                      {project.team.slice(0, 3).map((member, idx) => (
                        <div
                          key={idx}
                          className="w-8 h-8 rounded-full bg-[hsl(var(--color-accent))] border-2 border-white flex items-center justify-center text-white text-xs"
                          title={member}
                        >
                          {member[0]}
                        </div>
                      ))}
                      {project.team.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs">
                          +{project.team.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => onViewProject(project)}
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
        {projects.map((project) => (
          <div key={project.id} className="card p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h4 className="mb-1">{project.name}</h4>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  {project.customer}
                </p>
              </div>
              <button
                onClick={() => onViewProject(project)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <Eye className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[hsl(var(--color-text-secondary))]">وضعیت:</span>
                <span className={`badge ${getStatusBadge(project.status)}`}>
                  {getStatusLabel(project.status)}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-[hsl(var(--color-text-secondary))]">پیشرفت:</span>
                  <span>{project.progress}%</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-[hsl(var(--color-accent))] h-2 rounded-full"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[hsl(var(--color-text-secondary))]">بودجه:</span>
                <span>{(project.budget / 1000000).toFixed(0)} میلیون تومان</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[hsl(var(--color-text-secondary))]">تاریخ پایان:</span>
                <span>{project.endDate}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-[hsl(var(--color-text-secondary))]">تیم:</span>
                <div className="flex -space-x-2">
                  {project.team.slice(0, 3).map((member, idx) => (
                    <div
                      key={idx}
                      className="w-8 h-8 rounded-full bg-[hsl(var(--color-accent))] border-2 border-white flex items-center justify-center text-white text-xs"
                      title={member}
                    >
                      {member[0]}
                    </div>
                  ))}
                  {project.team.length > 3 && (
                    <div className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs">
                      +{project.team.length - 3}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}