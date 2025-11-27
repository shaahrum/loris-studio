import { useState } from 'react';
import { mockTeam } from '../data/mockData';
import { Plus, Mail, Phone, Calendar } from 'lucide-react';

export function Team() {
  const [team] = useState(mockTeam);

  const getDepartmentColor = (department: string) => {
    const colors = {
      'توسعه': 'bg-blue-100 text-blue-700',
      'طراحی': 'bg-purple-100 text-purple-700',
      'مدیریت': 'bg-green-100 text-green-700',
    };
    return colors[department as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>تیم و منابع انسانی</h1>
          <p className="text-[hsl(var(--color-text-secondary))] mt-1">
            مدیریت اعضای تیم و منابع انسانی
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          <span>عضو جدید</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-1">کل اعضا</div>
          <div className="text-2xl">{team.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-1">فعال</div>
          <div className="text-2xl">{team.filter(m => m.status === 'active').length}</div>
        </div>
        <div className="card p-4">
          <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-1">توسعه</div>
          <div className="text-2xl">{team.filter(m => m.department === 'توسعه').length}</div>
        </div>
        <div className="card p-4">
          <div className="text-[hsl(var(--color-text-secondary))] text-sm mb-1">طراحی</div>
          <div className="text-2xl">{team.filter(m => m.department === 'طراحی').length}</div>
        </div>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member) => (
          <div key={member.id} className="card p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-[hsl(var(--color-accent))] flex items-center justify-center text-white text-2xl flex-shrink-0 overflow-hidden">
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                ) : (
                  member.name[0]
                )}
              </div>
              <div className="flex-1">
                <h4 className="mb-1">{member.name}</h4>
                <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-2">
                  {member.role}
                </p>
                <span className={`badge ${getDepartmentColor(member.department)}`}>
                  {member.department}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              {member.email && !member.email.includes('@loris.local') && (
                <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                  <Mail className="w-4 h-4" />
                  <span>{member.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                <Phone className="w-4 h-4" />
                <span>{member.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-[hsl(var(--color-text-secondary))]">
                <Calendar className="w-4 h-4" />
                <span>شروع کار: {member.startDate}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[hsl(var(--color-border))] flex gap-2">
              <button className="btn-outline text-sm flex-1">پروفایل</button>
              <button className="btn-primary text-sm flex-1">ویرایش</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
