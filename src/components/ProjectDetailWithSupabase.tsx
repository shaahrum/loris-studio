import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { ArrowRight, Users, Calendar, DollarSign, CheckCircle, FileText, Loader2, Plus, Trash2, Edit, ExternalLink, Clock, MapPin } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { toJalali } from '../utils/date';
import { ConfirmDialog } from './ConfirmDialog';
import { TaskModal } from './TaskModal';
import { FileModal } from './FileModal';
import { MeetingModal } from './MeetingModal';

interface ProjectDetailProps {
  projectId: string;
  onBack: () => void;
}

export function ProjectDetailWithSupabase({ projectId, onBack }: ProjectDetailProps) {
  const toast = useToast();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [deleteTask, setDeleteTask] = useState<any>(undefined);
  const [deleteMeeting, setDeleteMeeting] = useState<any>(undefined);
  const [deleteFile, setDeleteFile] = useState<any>(undefined);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(undefined);
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<any>(undefined);

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  async function loadProjectData() {
    try {
      setLoading(true);
      const [projectRes, tasksRes, meetingsRes, filesRes] = await Promise.all([
        db.projects.getById(projectId),
        db.tasks.getByProject(projectId),
        db.meetings.getByProject(projectId),
        db.files.getByProject(projectId)
      ]);

      if (projectRes.error) throw projectRes.error;
      if (tasksRes.error) throw tasksRes.error;

      setProject(projectRes.data);
      setTasks(tasksRes.data || []);
      console.log('✅ Meetings loaded for project:', meetingsRes.data);
      setMeetings(meetingsRes.data || []);
      console.log('✅ Files loaded for project:', filesRes.data);
      setFiles(filesRes.data || []);
    } catch (error: any) {
      console.error('Error loading project:', error);
      toast.error('خطا در بارگذاری پروژه', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteTask(taskId: string) {
    try {
      const { error } = await db.tasks.delete(taskId);
      if (error) throw error;
      setTasks(tasks.filter(t => t.id !== taskId));
      toast.success('تسک با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting task:', error);
      toast.error('خطا در حذف تسک', error.message);
    }
  }

  async function handleDeleteMeeting(meetingId: string) {
    try {
      const { error } = await db.meetings.delete(meetingId);
      if (error) throw error;
      setMeetings(meetings.filter(m => m.id !== meetingId));
      toast.success('جلسه با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting meeting:', error);
      toast.error('خطا در حذف جلسه', error.message);
    }
  }

  async function handleDeleteFile(fileId: string) {
    try {
      const { error } = await db.files.delete(fileId);
      if (error) throw error;
      setFiles(files.filter(f => f.id !== fileId));
      toast.success('فایل با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting file:', error);
      toast.error('خطا در حذف فایل', error.message);
    }
  }

  const tabs = [
    { id: 'overview', label: 'بررسی کلی' },
    { id: 'tasks', label: 'تسک‌ها' },
    { id: 'meetings', label: 'جلسات' },
    { id: 'files', label: 'فایل‌ها' },
  ];

  const getStatusBadge = (status: string) => {
    const badges = {
      planning: 'badge-info',
      'in-progress': 'badge-warning',
      review: 'badge-warning',
      completed: 'badge-success',
      'on-hold': 'badge-neutral',
      todo: 'badge-neutral',
      done: 'badge-success',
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
      pending: 'برنامه‌ریزی شده',
      scheduled: 'برنامه‌ریزی شده',
      held: 'برگزار شده',
      cancelled: 'لغو شده',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getMeetingStatusBadge = (status: string) => {
    const badges = {
      scheduled: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      completed: 'bg-green-500/10 text-green-500 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    return badges[status as keyof typeof badges] || 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      low: 'badge-info',
      medium: 'badge-warning',
      high: 'badge-danger',
      urgent: 'badge-danger',
    };
    return badges[priority as keyof typeof badges] || 'badge-neutral';
  };

  const getPriorityLabel = (priority: string) => {
    const labels = {
      low: 'کم',
      medium: 'متوسط',
      high: 'بالا',
      urgent: 'فوری',
    };
    return labels[priority as keyof typeof labels] || priority;
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری پروژه...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <p className="text-[hsl(var(--color-text-secondary))]">پروژه یافت نشد</p>
          <button onClick={onBack} className="btn-outline mt-4">بازگشت</button>
        </div>
      </div>
    );
  }

  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const totalTasks = tasks.length;

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1>{project.name}</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            {project.customer_name}
          </p>
        </div>
        <span className={`badge ${getStatusBadge(project.status)}`}>
          {getStatusLabel(project.status)}
        </span>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[hsl(var(--color-accent-light))] rounded-lg">
              <Calendar className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">شروع</div>
              <div>{project.start_date ? toJalali(project.start_date) : '-'}</div>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[hsl(var(--color-accent-light))] rounded-lg">
              <Calendar className="w-5 h-5 text-[hsl(var(--color-accent))]" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">پایان</div>
              <div>{project.end_date ? toJalali(project.end_date) : '-'}</div>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-500/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">بودجه</div>
              <div>{project.budget ? `${(project.budget / 1000000).toFixed(0)} م` : '-'}</div>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <CheckCircle className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">پیشرفت</div>
              <div>{project.progress || 0}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[hsl(var(--color-text-secondary))]">پیشرفت کلی</span>
          <span className="text-sm">{project.progress || 0}%</span>
        </div>
        <div className="h-3 bg-[hsl(var(--color-bg-tertiary))] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[hsl(var(--color-accent))] to-[hsl(var(--color-primary))] transition-all duration-500"
            style={{ width: `${project.progress || 0}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-[hsl(var(--color-border-subtle))] px-6">
          <div className="flex gap-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  py-4 border-b-2 transition-colors whitespace-nowrap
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
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="mb-2">توضیحات</h4>
                <p className="text-[hsl(var(--color-text-secondary))]">
                  {project.description || 'توضیحاتی برای این پروژه ثبت نشده است.'}
                </p>
              </div>

              {project.team_members && project.team_members.length > 0 && (
                <div>
                  <h4 className="mb-3">اعضای تیم</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.team_members.map((member: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-2 bg-[hsl(var(--color-bg-tertiary))] rounded-lg"
                      >
                        <Users className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                        <span className="text-sm">{member}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-3">آمار تسک‌ها</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1 card p-4">
                    <div className="text-sm text-[hsl(var(--color-text-secondary))] mb-1">کل تسک‌ها</div>
                    <div className="text-2xl">{totalTasks}</div>
                  </div>
                  <div className="flex-1 card p-4">
                    <div className="text-sm text-[hsl(var(--color-text-secondary))] mb-1">تکمیل شده</div>
                    <div className="text-2xl text-green-400">{completedTasks}</div>
                  </div>
                  <div className="flex-1 card p-4">
                    <div className="text-sm text-[hsl(var(--color-text-secondary))] mb-1">باقی‌مانده</div>
                    <div className="text-2xl text-amber-400">{totalTasks - completedTasks}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4>تسک‌های پروژه</h4>
                <button 
                  onClick={() => {
                    setEditingTask(undefined);
                    setIsTaskModalOpen(true);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>تسک جدید</span>
                </button>
              </div>

              {tasks.length > 0 ? (
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div key={task.id} className="card p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h5 className="mb-1">{task.title}</h5>
                          {task.description && (
                            <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                              {task.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingTask(task);
                              setIsTaskModalOpen(true);
                            }}
                            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                            title="ویرایش"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTask(task)}
                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`badge ${getStatusBadge(task.status)}`}>
                          {getStatusLabel(task.status)}
                        </span>
                        <span className={`badge ${getPriorityBadge(task.priority)}`}>
                          {getPriorityLabel(task.priority)}
                        </span>
                        {task.assigned_to && (
                          <span className="text-sm text-[hsl(var(--color-text-secondary))]">
                            <Users className="w-4 h-4 inline mr-1" />
                            {task.assigned_to}
                          </span>
                        )}
                        {task.due_date && (
                          <span className="text-sm text-[hsl(var(--color-text-secondary))]">
                            <Calendar className="w-4 h-4 inline mr-1" />
                            {toJalali(task.due_date)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-12 text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
                  <p className="text-[hsl(var(--color-text-secondary))]">هنوز تسکی اضافه نشده</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'meetings' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4>جلسات پروژه</h4>
                <button 
                  onClick={() => {
                    setEditingMeeting(undefined);
                    setIsMeetingModalOpen(true);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>جلسه جدید</span>
                </button>
              </div>

              {meetings.length > 0 ? (
                <div className="space-y-3">
                  {meetings.map((meeting) => (
                    <div key={meeting.id} className="card p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <h5>{meeting.title}</h5>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getMeetingStatusBadge(meeting.status || 'scheduled')}`}>
                              {getStatusLabel(meeting.status || 'scheduled')}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 flex-wrap text-sm text-[hsl(var(--color-text-secondary))]">
                            {meeting.date && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {toJalali(meeting.date)}
                              </span>
                            )}
                            {meeting.time && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {meeting.time}
                              </span>
                            )}
                            {meeting.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {meeting.location}
                              </span>
                            )}
                          </div>

                          {meeting.attendees && (
                            <div className="flex items-center gap-1 mt-2 text-sm text-[hsl(var(--color-text-secondary))]">
                              <Users className="w-4 h-4" />
                              <span>{meeting.attendees}</span>
                            </div>
                          )}

                          {meeting.minutes && (
                            <div className="mt-3 p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
                              <div className="flex items-center gap-2 mb-2 text-sm">
                                <FileText className="w-4 h-4 text-[hsl(var(--color-accent))]" />
                                <span>صورتجلسه:</span>
                              </div>
                              <p className="text-sm text-[hsl(var(--color-text-secondary))] whitespace-pre-wrap">
                                {meeting.minutes}
                              </p>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingMeeting(meeting);
                              setIsMeetingModalOpen(true);
                            }}
                            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
                            title="ویرایش"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteMeeting(meeting)}
                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-12 text-center">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
                  <p className="text-[hsl(var(--color-text-secondary))]">هنوز جلسه‌ای ثبت نشده</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'files' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4>فایل‌های پروژه</h4>
                <button 
                  onClick={() => setIsFileModalOpen(true)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>افزودن فایل</span>
                </button>
              </div>

              {files.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {files.map((file) => (
                    <div key={file.id} className="card p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-3">
                        <div className="p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
                          <FileText className="w-6 h-6 text-[hsl(var(--color-accent))]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="mb-1 truncate">{file.name}</h5>
                          {file.description && (
                            <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-2">
                              {file.description}
                            </p>
                          )}
                          <div className="flex items-center gap-3 text-xs text-[hsl(var(--color-text-tertiary))]">
                            {file.type && (
                              <span className="badge badge-neutral">{
                                file.type === 'document' ? 'سند' :
                                file.type === 'image' ? 'تصویر' :
                                file.type === 'video' ? 'ویدیو' :
                                file.type === 'archive' ? 'آرشیو' :
                                'سایر'
                              }</span>
                            )}
                            {file.size && <span>{file.size}</span>}
                            {file.uploaded_at && (
                              <span>{toJalali(file.uploaded_at)}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-accent))]"
                            title="مشاهده فایل"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => setDeleteFile(file)}
                            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                            title="حذف فایل"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-12 text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
                  <p className="text-[hsl(var(--color-text-secondary))]">هنوز فایلی اضافه نشده</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirm Delete Task Dialog */}
      <ConfirmDialog
        isOpen={deleteTask !== undefined}
        title="حذف تسک"
        message={`آیا مطمئن هستید که می‌خواهید تسک "${deleteTask?.title}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteTask) {
            handleDeleteTask(deleteTask.id);
          }
          setDeleteTask(undefined);
        }}
        onCancel={() => setDeleteTask(undefined)}
      />

      {/* Confirm Delete Meeting Dialog */}
      <ConfirmDialog
        isOpen={deleteMeeting !== undefined}
        title="حذف جلسه"
        message={`آیا مطمئن هستید که می‌خواهید جلسه "${deleteMeeting?.title}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteMeeting) {
            handleDeleteMeeting(deleteMeeting.id);
          }
          setDeleteMeeting(undefined);
        }}
        onCancel={() => setDeleteMeeting(undefined)}
      />

      {/* Confirm Delete File Dialog */}
      <ConfirmDialog
        isOpen={deleteFile !== undefined}
        title="حذف فایل"
        message={`آیا مطمئن هستید که می‌خواهید فایل "${deleteFile?.name}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteFile) {
            handleDeleteFile(deleteFile.id);
          }
          setDeleteFile(undefined);
        }}
        onCancel={() => setDeleteFile(undefined)}
      />

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(undefined);
        }}
        onSuccess={() => {
          loadProjectData();
          setIsTaskModalOpen(false);
          setEditingTask(undefined);
        }}
        task={editingTask}
        projectId={projectId}
      />

      {/* Meeting Modal */}
      <MeetingModal
        isOpen={isMeetingModalOpen}
        onClose={() => {
          setIsMeetingModalOpen(false);
          setEditingMeeting(undefined);
        }}
        onSuccess={() => {
          loadProjectData();
          setIsMeetingModalOpen(false);
          setEditingMeeting(undefined);
        }}
        meeting={editingMeeting}
        projectId={projectId}
      />

      {/* File Modal */}
      <FileModal
        isOpen={isFileModalOpen}
        onClose={() => setIsFileModalOpen(false)}
        onSuccess={(file) => {
          setFiles([...files, file]);
          setIsFileModalOpen(false);
        }}
        projectId={projectId}
      />
    </div>
  );
}
