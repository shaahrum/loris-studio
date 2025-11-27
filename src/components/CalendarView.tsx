import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, List, Clock, MapPin, Users as UsersIcon, Trash2 } from 'lucide-react';
import {
  dateToJalaali,
  jalaaliToDate,
  PERSIAN_MONTHS,
  PERSIAN_WEEKDAYS,
  getMonthLength,
  JalaaliDate,
} from '../utils/jalaali';
import { toJalali } from '../utils/date';
import { db } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';
import { useConfirm } from '../contexts/ConfirmContext';
import { MeetingModal } from './MeetingModal';

interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration?: string;
  attendees?: string | string[];
  location?: string;
  description?: string;
  type: string;
  created_at?: string;
}

type ViewTab = 'list' | 'calendar';

export function CalendarView() {
  const toast = useToast();
  const confirm = useConfirm();
  const today = dateToJalaali(new Date());
  
  const [currentMonth, setCurrentMonth] = useState<JalaaliDate>({
    year: today.year,
    month: today.month,
    day: 1,
  });
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<JalaaliDate | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<ViewTab>('list');

  useEffect(() => {
    loadMeetings();
  }, []);

  async function loadMeetings() {
    try {
      setLoading(true);
      const { data, error } = await db.meetings.getAll();
      if (error) throw error;
      setMeetings(data || []);
    } catch (error: any) {
      console.error('Error loading meetings:', error);
      toast.error('خطا در بارگذاری جلسات', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(meeting: Meeting) {
    const confirmed = await confirm(
      'حذف جلسه',
      `آیا مطمئن هستید که می‌خواهید جلسه "${meeting.title}" را حذف کنید؟`
    );

    if (!confirmed) return;

    try {
      const { error } = await db.meetings.delete(meeting.id);
      if (error) throw error;

      toast.success('حذف شد!', 'جلسه با موفقیت حذف شد');
      loadMeetings();
    } catch (error: any) {
      console.error('Error deleting meeting:', error);
      toast.error('خطا در حذف جلسه', error.message);
    }
  }

  function handleEdit(meeting: Meeting) {
    setEditingMeeting(meeting);
    setShowModal(true);
  }

  // تغییر ماه
  const changeMonth = (delta: number) => {
    let newMonth = currentMonth.month + delta;
    let newYear = currentMonth.year;

    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }

    setCurrentMonth({ year: newYear, month: newMonth, day: 1 });
  };

  // رفتن به امروز
  const goToToday = () => {
    const today = dateToJalaali(new Date());
    setCurrentMonth({ ...today, day: 1 });
  };

  // دریافت جلسات یک روز خاص
  const getMeetingsForDate = (jDate: JalaaliDate) => {
    try {
      const gDate = jalaaliToDate(jDate);
      const dateStr = gDate.toISOString().split('T')[0];
      return meetings.filter((m) => m.date === dateStr);
    } catch (error) {
      console.error('Error getting meetings for date:', error);
      return [];
    }
  };

  // رندر تقویم با useMemo
  const calendarDays = useMemo(() => {
    try {
      const monthLength = getMonthLength(currentMonth.year, currentMonth.month);
      const firstDayOfMonth = jalaaliToDate({ ...currentMonth, day: 1 });
      const firstWeekday = (firstDayOfMonth.getDay() + 1) % 7; // شنبه = 0

      const days: (JalaaliDate | null)[] = [];

      // روزهای خالی ابتدای ماه
      for (let i = 0; i < firstWeekday; i++) {
        days.push(null);
      }

      // روزهای ماه
      for (let i = 1; i <= monthLength; i++) {
        days.push({ year: currentMonth.year, month: currentMonth.month, day: i });
      }

      return days;
    } catch (error) {
      console.error('Error rendering calendar:', error);
      return [];
    }
  }, [currentMonth]);

  const getDayClass = (jDate: JalaaliDate | null) => {
    if (!jDate) return '';

    try {
      const isToday =
        today.year === jDate.year &&
        today.month === jDate.month &&
        today.day === jDate.day;

      const dayMeetings = getMeetingsForDate(jDate);
      const hasMeetings = dayMeetings.length > 0;

      const gDate = jalaaliToDate(jDate);
      const dayOfWeek = (gDate.getDay() + 1) % 7;
      const isWeekend = dayOfWeek === 6; // جمعه

      return `
        ${isToday ? 'border-2 border-[hsl(var(--color-accent))]' : ''}
        ${hasMeetings ? 'bg-[hsl(var(--color-accent))]/5' : ''}
        ${isWeekend ? 'text-red-400' : ''}
      `;
    } catch (error) {
      console.error('Error getting day class:', error);
      return '';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'internal': return 'bg-blue-500/20 text-blue-400';
      case 'client': return 'bg-green-500/20 text-green-400';
      case 'review': return 'bg-purple-500/20 text-purple-400';
      case 'planning': return 'bg-orange-500/20 text-orange-400';
      case 'partner': return 'bg-pink-500/20 text-pink-400';
      default: return 'bg-[hsl(var(--color-accent))]/20 text-[hsl(var(--color-accent))]';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'internal': return 'داخلی';
      case 'client': return 'مشتری';
      case 'review': return 'بررسی';
      case 'planning': return 'برنامه‌ریزی';
      case 'partner': return 'شریک';
      default: return type;
    }
  };

  const formatAttendees = (attendees: any) => {
    if (Array.isArray(attendees)) {
      return attendees.join(', ');
    }
    if (typeof attendees === 'string') {
      return attendees;
    }
    return '';
  };

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>جلسات</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت جلسات و رویدادها • {PERSIAN_MONTHS[currentMonth.month - 1]} {currentMonth.year}
          </p>
        </div>
        <button
          onClick={() => {
            setEditingMeeting(undefined);
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>جلسه جدید</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="card-elevated">
        <div className="border-b border-[hsl(var(--color-border-subtle))]">
          <div className="flex gap-1 p-2">
            <button
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all ${
                activeTab === 'list'
                  ? 'bg-[hsl(var(--color-accent))] text-white shadow-lg'
                  : 'text-[hsl(var(--color-text-secondary))] hover:bg-[hsl(var(--color-bg-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              <List className="w-5 h-5" />
              <span>جلسات</span>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all ${
                activeTab === 'calendar'
                  ? 'bg-[hsl(var(--color-accent))] text-white shadow-lg'
                  : 'text-[hsl(var(--color-text-secondary))] hover:bg-[hsl(var(--color-bg-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              <CalendarIcon className="w-5 h-5" />
              <span>تقویم</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* تب لیست جلسات */}
          {activeTab === 'list' && (
            <div>
              {meetings.length === 0 ? (
                <div className="text-center py-16">
                  <CalendarIcon className="w-20 h-20 mx-auto mb-6 text-[hsl(var(--color-text-tertiary))]" />
                  <h3 className="mb-2">هنوز جلسه‌ای ثبت نشده است</h3>
                  <p className="text-[hsl(var(--color-text-secondary))] mb-6">
                    اولین جلسه خود را اضافه کنید
                  </p>
                  <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary"
                  >
                    <Plus className="w-5 h-5 inline-block ml-2" />
                    افزودن جلسه
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {meetings
                    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .map((meeting) => (
                      <div
                        key={meeting.id}
                        className="p-4 bg-[hsl(var(--color-bg-secondary))] rounded-xl hover:bg-[hsl(var(--color-bg-tertiary))] transition-all group"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <h4 className="truncate">{meeting.title}</h4>
                              <span className={`badge text-xs ${getTypeColor(meeting.type)}`}>
                                {getTypeLabel(meeting.type)}
                              </span>
                            </div>
                            
                            <div className="space-y-1 text-sm text-[hsl(var(--color-text-secondary))]">
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="w-4 h-4 flex-shrink-0" />
                                <span>{toJalali(meeting.date)}</span>
                              </div>
                              
                              {meeting.time && (
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 flex-shrink-0" />
                                  <span>
                                    {meeting.time}
                                    {meeting.duration && ` (${meeting.duration} دقیقه)`}
                                  </span>
                                </div>
                              )}
                              
                              {meeting.location && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate">{meeting.location}</span>
                                </div>
                              )}
                              
                              {meeting.attendees && (
                                <div className="flex items-center gap-2">
                                  <UsersIcon className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate">{formatAttendees(meeting.attendees)}</span>
                                </div>
                              )}
                            </div>

                            {meeting.description && (
                              <p className="text-sm text-[hsl(var(--color-text-tertiary))] mt-2 line-clamp-2">
                                {meeting.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEdit(meeting)}
                              className="p-2 hover:bg-[hsl(var(--color-bg-secondary))] rounded-lg transition-colors"
                            >
                              <span className="text-sm text-[hsl(var(--color-accent))]">ویرایش</span>
                            </button>
                            <button
                              onClick={() => handleDelete(meeting)}
                              className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* تب تقویم */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              {/* Calendar Header */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => changeMonth(1)}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <div className="flex items-center gap-4">
                  <h3>
                    {PERSIAN_MONTHS[currentMonth.month - 1]} {currentMonth.year}
                  </h3>
                  <button
                    onClick={goToToday}
                    className="btn-secondary text-sm"
                  >
                    امروز
                  </button>
                </div>

                <button
                  onClick={() => changeMonth(-1)}
                  className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2">
                {/* نام روزهای هفته */}
                {PERSIAN_WEEKDAYS.map((day, idx) => (
                  <div
                    key={day}
                    className={`text-center py-3 text-sm font-medium ${
                      idx === 6 ? 'text-red-400' : 'text-[hsl(var(--color-text-secondary))]'
                    }`}
                  >
                    {day}
                  </div>
                ))}

                {/* روزهای ماه */}
                {calendarDays.map((jDate, index) => {
                  if (!jDate) {
                    return <div key={`empty-${index}`} className="aspect-square" />;
                  }

                  const dayMeetings = getMeetingsForDate(jDate);

                  return (
                    <div
                      key={`${jDate.year}-${jDate.month}-${jDate.day}`}
                      onClick={() => setSelectedDate(jDate)}
                      className={`
                        aspect-square rounded-xl p-2 transition-all cursor-pointer
                        hover:bg-[hsl(var(--color-bg-tertiary))] hover:scale-105
                        ${getDayClass(jDate)}
                      `}
                    >
                      <div className="h-full flex flex-col">
                        <div className="text-center mb-1 text-sm">{jDate.day}</div>
                        {dayMeetings.length > 0 && (
                          <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                            {dayMeetings.slice(0, 2).map((meeting) => (
                              <div
                                key={meeting.id}
                                className="text-xs bg-[hsl(var(--color-accent))] text-white rounded px-1 py-0.5 truncate"
                                title={`${meeting.time} ${meeting.title}`}
                              >
                                {meeting.time}
                              </div>
                            ))}
                            {dayMeetings.length > 2 && (
                              <div className="text-xs text-[hsl(var(--color-text-tertiary))] text-center">
                                +{dayMeetings.length - 2}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* راهنما */}
              <div className="flex items-center gap-6 pt-6 border-t border-[hsl(var(--color-border-subtle))] flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-[hsl(var(--color-accent))] rounded" />
                  <span className="text-sm text-[hsl(var(--color-text-secondary))]">امروز</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[hsl(var(--color-accent))]/5 rounded" />
                  <span className="text-sm text-[hsl(var(--color-text-secondary))]">دارای جلسه</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-transparent rounded" />
                  <span className="text-sm text-red-400">جمعه</span>
                </div>
              </div>

              {/* جزئیات روز انتخاب شده */}
              {selectedDate && (
                <div className="pt-6 border-t border-[hsl(var(--color-border-subtle))]">
                  <div className="flex items-center justify-between mb-4">
                    <h4>
                      {PERSIAN_WEEKDAYS[(jalaaliToDate(selectedDate).getDay() + 1) % 7]} -{' '}
                      {selectedDate.day} {PERSIAN_MONTHS[selectedDate.month - 1]} {selectedDate.year}
                    </h4>
                    <button
                      onClick={() => setSelectedDate(null)}
                      className="text-sm text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text-primary))]"
                    >
                      بستن
                    </button>
                  </div>

                  {getMeetingsForDate(selectedDate).length > 0 ? (
                    <div className="space-y-3">
                      {getMeetingsForDate(selectedDate).map((meeting) => (
                        <div
                          key={meeting.id}
                          className="p-4 bg-[hsl(var(--color-bg-secondary))] rounded-xl hover:bg-[hsl(var(--color-bg-tertiary))] transition-colors"
                        >
                          <h4 className="mb-2">{meeting.title}</h4>
                          <div className="space-y-1 text-sm text-[hsl(var(--color-text-secondary))]">
                            {meeting.time && (
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                <span>{meeting.time}</span>
                              </div>
                            )}
                            {meeting.location && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                <span>{meeting.location}</span>
                              </div>
                            )}
                            {meeting.attendees && (
                              <div className="flex items-center gap-2">
                                <UsersIcon className="w-4 h-4" />
                                <span>{formatAttendees(meeting.attendees)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-[hsl(var(--color-text-secondary))] py-8">
                      هیچ جلسه‌ای در این روز ثبت نشده است
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <MeetingModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingMeeting(undefined);
        }}
        onSuccess={() => {
          loadMeetings();
          setShowModal(false);
          setEditingMeeting(undefined);
        }}
        meeting={editingMeeting}
      />
    </div>
  );
}
