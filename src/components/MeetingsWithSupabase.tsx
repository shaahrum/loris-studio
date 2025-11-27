import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Calendar as CalendarIcon, Plus, Clock, MapPin, Users, Loader2, Trash2, Edit } from 'lucide-react';
import { MeetingModal } from './MeetingModal';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from '../contexts/ToastContext';
import { toJalali } from '../utils/date';

export function MeetingsWithSupabase() {
  const toast = useToast();
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'calendar' | 'list'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<any>(undefined);
  const [deleteMeeting, setDeleteMeeting] = useState<any>(undefined);

  useEffect(() => {
    loadMeetings();
  }, []);

  async function loadMeetings() {
    try {
      setLoading(true);
      const { data, error } = await db.meetings.getAll();
      if (error) throw error;
      console.log('✅ Meetings loaded:', data);
      data?.forEach(m => console.log('📋 Meeting:', m.title, '| Type:', m.type, '| Status:', m.status, '| Badge:', getStatusBadge(m.status || 'scheduled')));
      setMeetings(data || []);
    } catch (error: any) {
      console.error('Error loading meetings:', error);
      toast.error('خطا در بارگذاری جلسات', error.message);
    } finally {
      setLoading(false);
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

  const getTypeBadge = (type: string) => {
    const badges = {
      internal: 'badge-info',
      client: 'badge-success',
      partner: 'badge-warning',
    };
    return badges[type as keyof typeof badges] || 'badge-neutral';
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      internal: 'داخلی',
      client: 'با مشتری',
      partner: 'با شریک',
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      scheduled: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      completed: 'bg-green-500/10 text-green-500 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    return badges[status as keyof typeof badges] || 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      scheduled: 'برنامه‌ریزی شده',
      completed: 'برگزار شده',
      cancelled: 'لغو شده',
    };
    return labels[status as keyof typeof labels] || 'برنامه‌ریزی شده';
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری جلسات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>جلسات و تقویم</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت و برنامه‌ریزی جلسات • {meetings.length} جلسه
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => {
          setEditingMeeting(undefined);
          setIsModalOpen(true);
        }}>
          <Plus className="w-5 h-5" />
          <span>جلسه جدید</span>
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setView('list')}
          className={`px-4 py-2 rounded-lg transition-colors ${view === 'list' ? 'bg-[hsl(var(--color-primary))] text-white' : 'bg-[hsl(var(--color-bg-tertiary))] text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'}`}
        >
          لیست
        </button>
        <button
          onClick={() => setView('calendar')}
          className={`px-4 py-2 rounded-lg transition-colors ${view === 'calendar' ? 'bg-[hsl(var(--color-primary))] text-white' : 'bg-[hsl(var(--color-bg-tertiary))] text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'}`}
        >
          تقویم
        </button>
      </div>

      {/* Meetings List */}
      {view === 'list' && (
        <div className="space-y-4">
          {meetings.map((meeting) => (
            <div key={meeting.id} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h3 className="m-0">{meeting.title}</h3>
                    {meeting.type && (
                      <span className={`badge ${getTypeBadge(meeting.type)} text-xs`}>
                        {getTypeLabel(meeting.type)}
                      </span>
                    )}
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(meeting.status || 'scheduled')}`}>
                      {getStatusLabel(meeting.status || 'scheduled')}
                    </span>
                  </div>
                  {meeting.description && (
                    <p className="text-sm text-[hsl(var(--color-text-secondary))] line-clamp-2">
                      {meeting.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingMeeting(meeting);
                      setIsModalOpen(true);
                    }}
                    className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setDeleteMeeting(meeting)}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-[hsl(var(--color-text-secondary))] hover:text-red-500"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                  <CalendarIcon className="w-4 h-4" />
                  <span>{meeting.date ? toJalali(new Date(meeting.date)) : '-'}</span>
                </div>
                {meeting.time && (
                  <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                    <Clock className="w-4 h-4" />
                    <span>{meeting.time}</span>
                  </div>
                )}
                {meeting.location && (
                  <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{meeting.location}</span>
                  </div>
                )}
              </div>

              {meeting.attendees && meeting.attendees.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
                  <div className="flex items-center gap-2 text-sm text-[hsl(var(--color-text-secondary))] mb-2">
                    <Users className="w-4 h-4" />
                    <span>شرکت‌کنندگان:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {meeting.attendees.map((attendee: string, index: number) => (
                      <span key={index} className="badge badge-neutral text-xs">
                        {attendee}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {meetings.length === 0 && (
            <div className="card p-12 text-center">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
              <p className="text-[hsl(var(--color-text-secondary))]">هنوز جلسه‌ای ثبت نشده</p>
            </div>
          )}
        </div>
      )}

      {/* Calendar View (Placeholder) */}
      {view === 'calendar' && (
        <div className="card p-12 text-center">
          <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-accent))]" />
          <h3 className="mb-2">نمای تقویم</h3>
          <p className="text-[hsl(var(--color-text-secondary))]">
            به زودی...
          </p>
        </div>
      )}

      {/* Meeting Modal */}
      <MeetingModal
        isOpen={isModalOpen}
        meeting={editingMeeting}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMeeting(undefined);
        }}
        onSuccess={loadMeetings}
      />

      {/* Confirm Delete Dialog */}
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
    </div>
  );
}
