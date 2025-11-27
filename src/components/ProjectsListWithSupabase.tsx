import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Plus, Search, Filter, Eye, Loader2, Trash2, Edit, Calendar } from 'lucide-react';
import { ProjectModal } from './ProjectModal';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from '../contexts/ToastContext';
import { Project as ProjectType } from '../types';
import { toJalali } from '../utils/date';

interface Project {
  id: string;
  name: string;
  customer_name: string;
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  budget: number;
  description: string;
  team_members: string[];
}

interface Props {
  onViewProject: (project: ProjectType) => void;
}

export function ProjectsListWithSupabase({ onViewProject }: Props) {
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);
  const [deleteProject, setDeleteProject] = useState<Project | undefined>(undefined);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoading(true);
      const { data, error } = await db.projects.getAll();

      if (error) throw error;

      setProjects(data || []);
    } catch (error: any) {
      console.error('Error loading projects:', error);
      toast.error('خطا در بارگذاری پروژه‌ها: ' + (error.message || ''));
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteProject(projectId: string) {
    try {
      const { error } = await db.projects.delete(projectId);
      if (error) throw error;

      setProjects(projects.filter(p => p.id !== projectId));
      toast.success('پروژه با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting project:', error);
      toast.error('خطا در حذف پروژه', error.message || '');
    }
  }

  const filteredProjects = projects.filter(project => {
    const matchesFilter = filter === 'all' || project.status === filter;
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    const badges = {
      planning: 'badge-info',
      'in-progress': 'badge-warning',
      review: 'badge-info',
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
      'on-hold': 'متوقف شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری پروژه‌ها...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>مدیریت پروژه‌ها</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مشاهده و مدیریت پروژه‌های جاری • {filteredProjects.length} پروژه
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => {
          setEditingProject(undefined);
          setIsModalOpen(true);
        }}>
          <Plus className="w-5 h-5" />
          <span>پروژه جدید</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-2 bg-[hsl(var(--color-bg-tertiary))] rounded-xl px-4 py-2 border border-[hsl(var(--color-border-subtle))]">
            <Search className="w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
            <input
              type="text"
              placeholder="جستجوی پروژه..."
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
              <option value="planning">برنامه‌ریزی</option>
              <option value="in-progress">در حال انجام</option>
              <option value="review">بررسی</option>
              <option value="completed">تکمیل شده</option>
              <option value="on-hold">متوقف شده</option>
            </select>
            <button className="btn-outline flex items-center gap-2">
              <Filter className="w-5 h-5" />
              <span className="hidden sm:inline">فیلتر</span>
            </button>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProjects.map((project) => (
          <div key={project.id} className="card p-6 hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="mb-2">{project.name}</h3>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  {project.customer_name}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onViewProject({
                    id: project.id,
                    name: project.name,
                    customer: project.customer_name,
                    status: project.status as any,
                    progress: project.progress,
                    startDate: project.start_date,
                    endDate: project.end_date,
                    budget: project.budget,
                    team: project.team_members || [],
                    description: project.description
                  })}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setEditingProject(project);
                    setIsModalOpen(true);
                  }}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setDeleteProject(project)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Status & Progress */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <span className={`badge ${getStatusBadge(project.status)}`}>
                  {getStatusLabel(project.status)}
                </span>
                <span className="text-sm">{project.progress}%</span>
              </div>
              <div className="w-full bg-[hsl(var(--color-bg-tertiary))] rounded-full h-2">
                <div
                  className="bg-[hsl(var(--color-accent))] h-2 rounded-full transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            {/* Date & Budget */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[hsl(var(--color-text-secondary))] mb-1">
                  <Calendar className="w-4 h-4 inline ml-1" />
                  تاریخ
                </p>
                <p>
                  {project.start_date ? toJalali(project.start_date) : '-'}
                  {' تا '}
                  {project.end_date ? toJalali(project.end_date) : '-'}
                </p>
              </div>
              <div>
                <p className="text-[hsl(var(--color-text-secondary))] mb-1">بودجه</p>
                <p>{project.budget ? `${(project.budget / 1000000).toFixed(0)} میلیون` : '-'}</p>
              </div>
            </div>

            {/* Team */}
            {project.team_members && project.team_members.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
                <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-2">تیم:</p>
                <div className="flex flex-wrap gap-2">
                  {project.team_members.map((member, index) => (
                    <span key={index} className="badge badge-neutral text-xs">
                      {member}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && !loading && (
        <div className="card p-12 text-center">
          <p className="text-[hsl(var(--color-text-secondary))]">
            هیچ پروژه‌ای یافت نشد
          </p>
        </div>
      )}

      {/* Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        project={editingProject}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProject(undefined);
        }}
        onSuccess={loadProjects}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteProject !== undefined}
        title="حذف پروژه"
        message={`آیا مطمئن هستید که می‌خواهید پروژه "${deleteProject?.name}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteProject) {
            handleDeleteProject(deleteProject.id);
          }
          setDeleteProject(undefined);
        }}
        onCancel={() => setDeleteProject(undefined)}
      />
    </div>
  );
}