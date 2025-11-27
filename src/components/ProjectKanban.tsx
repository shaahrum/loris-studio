import { ArrowRight, Eye } from 'lucide-react';
import { Project } from '../types';

interface ProjectKanbanProps {
  projects: Project[];
  onViewProject: (project: Project) => void;
  onBack: () => void;
}

export function ProjectKanban({ projects, onViewProject, onBack }: ProjectKanbanProps) {
  const columns = [
    { id: 'planning', title: 'برنامه‌ریزی', color: 'bg-blue-100' },
    { id: 'in-progress', title: 'در حال انجام', color: 'bg-amber-100' },
    { id: 'review', title: 'بررسی', color: 'bg-purple-100' },
    { id: 'completed', title: 'تکمیل شده', color: 'bg-green-100' },
  ];

  const getProjectsByStatus = (status: string) => {
    return projects.filter((p) => p.status === status);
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
        <div>
          <h1>پروژه‌ها - نمای کانبان</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت پروژه‌ها به صورت بصری
          </p>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max lg:min-w-0 lg:grid lg:grid-cols-4">
          {columns.map((column) => {
            const columnProjects = getProjectsByStatus(column.id);
            return (
              <div key={column.id} className="flex-shrink-0 w-80 lg:w-auto">
                <div className={`${column.color} rounded-lg p-3 mb-4`}>
                  <div className="flex items-center justify-between">
                    <h3>{column.title}</h3>
                    <span className="badge badge-neutral">{columnProjects.length}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {columnProjects.map((project) => (
                    <div key={project.id} className="card p-4 cursor-pointer hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="text-sm flex-1">{project.name}</h4>
                        <button
                          onClick={() => onViewProject(project)}
                          className="p-1 hover:bg-[hsl(var(--color-bg-tertiary))] rounded transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-[hsl(var(--color-text-secondary))] mb-3">
                        {project.customer}
                      </p>

                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-[hsl(var(--color-text-secondary))]">پیشرفت</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-[hsl(var(--color-accent))] h-1.5 rounded-full"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[hsl(var(--color-text-secondary))]">
                          {project.endDate}
                        </span>
                        <div className="flex -space-x-1">
                          {project.team.slice(0, 3).map((member, idx) => (
                            <div
                              key={idx}
                              className="w-6 h-6 rounded-full bg-[hsl(var(--color-accent))] border-2 border-white flex items-center justify-center text-white text-xs"
                              title={member}
                            >
                              {member[0]}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                  {columnProjects.length === 0 && (
                    <div className="text-center text-sm text-[hsl(var(--color-text-secondary))] py-8">
                      پروژه‌ای وجود ندارد
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}