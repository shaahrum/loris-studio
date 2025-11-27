import { useState } from 'react';
import { mockMeetings } from '../data/mockData';
import { Calendar as CalendarIcon, Plus, Clock, MapPin, Users } from 'lucide-react';

export function Meetings() {
  const [meetings] = useState(mockMeetings);
  const [view, setView] = useState<'calendar' | 'list'>('list');

  const getTypeBadge = (type: string) => {
    const badges = {
      internal: 'badge-info',
      client: 'badge-success',
      planning: 'badge-warning',
    };
    return badges[type as keyof typeof badges] || 'badge-neutral';
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      internal: 'داخلی',
      client: 'با مشتری',
      planning: 'برنامه‌ریزی',
    };
    return labels[type as keyof typeof labels] || type;
  };

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>جلسات و تقویم</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت و برنامه‌ریزی جلسات
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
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

      {/* Calendar View (Simplified) */}
      {view === 'calendar' && (
        <div className="card p-6">
          <div className="text-center py-12 text-[hsl(var(--color-text-secondary))]">
            <CalendarIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>نمای تقویم در حال توسعه است</p>
            <p className="text-sm mt-2">از نمای لیست استفاده کنید</p>
          </div>
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="space-y-4">
          {meetings.map((meeting) => (
            <div key={meeting.id} className="card p-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-3 bg-[hsl(var(--color-accent-light))] rounded-lg">
                      <CalendarIcon className="w-6 h-6 text-[hsl(var(--color-accent))]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-1">{meeting.title}</h3>
                      <span className={`badge ${getTypeBadge(meeting.type)}`}>
                        {getTypeLabel(meeting.type)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                      <span>{meeting.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                      <span>{meeting.time} ({meeting.duration} دقیقه)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                      <span>{meeting.location || 'نامشخص'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[hsl(var(--color-text-secondary))]" />
                      <span>{meeting.attendees.length} شرکت‌کننده</span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {meeting.attendees.map((attendee, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-xs"
                      >
                        {attendee}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex lg:flex-col gap-2">
                  <button className="btn-outline text-sm">جزئیات</button>
                  <button className="btn-primary text-sm">ویرایش</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}