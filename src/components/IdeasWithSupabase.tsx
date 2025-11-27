import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Lightbulb, Plus, Loader2, Trash2, Edit, Star, Tag, TrendingUp } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { ConfirmDialog } from './ConfirmDialog';
import { IdeaModal } from './IdeaModal';
import { toJalali } from '../utils/date';

export function IdeasWithSupabase() {
  const toast = useToast();
  const [ideas, setIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<any>(undefined);
  const [deleteIdea, setDeleteIdea] = useState<any>(undefined);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadIdeas();
  }, []);

  async function loadIdeas() {
    try {
      setLoading(true);
      const { data, error } = await db.ideas.getAll();
      if (error) throw error;
      setIdeas(data || []);
    } catch (error: any) {
      console.error('Error loading ideas:', error);
      toast.error('خطا در بارگذاری ایده‌ها', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteIdea(ideaId: string) {
    try {
      const { error } = await db.ideas.delete(ideaId);
      if (error) throw error;
      setIdeas(ideas.filter(i => i.id !== ideaId));
      toast.success('ایده با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting idea:', error);
      toast.error('خطا در حذف ایده', error.message);
    }
  }

  const filteredIdeas = ideas.filter(idea => {
    if (filter === 'all') return true;
    return idea.status === filter;
  });

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      new: 'badge-info',
      'in-progress': 'badge-warning',
      implemented: 'badge-success',
      rejected: 'badge-danger',
    };
    return badges[status] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      new: 'جدید',
      'in-progress': 'در حال بررسی',
      implemented: 'اجرا شده',
      rejected: 'رد شده',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری ایده‌ها...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>بانک ایده‌ها</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت ایده‌های جدید • {filteredIdeas.length} ایده
          </p>
        </div>
        <button 
          onClick={() => {
            setEditingIdea(undefined);
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>ایده جدید</span>
        </button>
      </div>

      {/* Filter */}
      <div className="card p-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field w-full sm:w-auto"
        >
          <option value="all">همه ایده‌ها</option>
          <option value="new">جدید</option>
          <option value="in-progress">در حال بررسی</option>
          <option value="implemented">اجرا شده</option>
          <option value="rejected">رد شده</option>
        </select>
      </div>

      {/* Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIdeas.map((idea) => (
          <div key={idea.id} className="card p-6 hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                  <h3>{idea.title}</h3>
                </div>
                <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-3">
                  {idea.description}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingIdea(idea);
                    setIsModalOpen(true);
                  }}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                  title="ویرایش"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteIdea(idea)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Status & Priority */}
            <div className="flex items-center justify-between mb-4">
              <span className={`badge ${getStatusBadge(idea.status)}`}>
                {getStatusLabel(idea.status)}
              </span>
              {idea.priority && (
                <div className="flex items-center gap-1">
                  {[...Array(idea.priority)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              )}
            </div>

            {/* Category & Tags */}
            <div className="flex items-center gap-2 flex-wrap mb-3">
              {idea.category && (
                <span className="badge badge-neutral text-xs">
                  {idea.category}
                </span>
              )}
              {idea.estimated_effort && (
                <span className="badge badge-info text-xs">
                  تلاش: {idea.estimated_effort}
                </span>
              )}
              {idea.potential_value && (
                <span className="badge badge-success text-xs">
                  ارزش: {idea.potential_value}
                </span>
              )}
            </div>

            {/* Meta */}
            <div className="text-sm text-[hsl(var(--color-text-secondary))] space-y-1">
              {idea.submitter && (
                <p>پیشنهاددهنده: {idea.submitter}</p>
              )}
              {idea.created_at && (
                <p>تاریخ: {toJalali(new Date(idea.created_at))}</p>
              )}
            </div>
          </div>
        ))}

        {filteredIdeas.length === 0 && (
          <div className="col-span-full card p-12 text-center">
            <Lightbulb className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
            <p className="text-[hsl(var(--color-text-secondary))]">هنوز ایده‌ای ثبت نشده</p>
          </div>
        )}
      </div>

      {/* Idea Modal */}
      <IdeaModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingIdea(undefined);
        }}
        onSuccess={() => {
          loadIdeas();
          setIsModalOpen(false);
          setEditingIdea(undefined);
        }}
        idea={editingIdea}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteIdea !== undefined}
        title="حذف ایده"
        message={`آیا مطمئن هستید که می‌خواهید ایده "${deleteIdea?.title}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteIdea) {
            handleDeleteIdea(deleteIdea.id);
          }
          setDeleteIdea(undefined);
        }}
        onCancel={() => setDeleteIdea(undefined)}
      />
    </div>
  );
}