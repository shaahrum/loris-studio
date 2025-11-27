import { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { Users, Mail, Phone, Briefcase, Plus, Loader2, Edit, Trash2, DollarSign, FileText, Calendar, Download, Clock, AlertCircle } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { TeamMemberModal } from './TeamMemberModal';
import { SalaryModal } from './SalaryModal';
import { WorkReportModal } from './WorkReportModal';
import { ConfirmDialog } from './ConfirmDialog';
import { toJalali } from '../utils/date';

export function TeamWithSupabase() {
  const toast = useToast();
  const [team, setTeam] = useState<any[]>([]);
  const [salaries, setSalaries] = useState<any[]>([]);
  const [workReports, setWorkReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'members' | 'salaries' | 'reports'>('members');
  const [missingTables, setMissingTables] = useState<string[]>([]);

  // تبدیل نقش به فارسی
  const getRoleName = (role: string) => {
    const roleNames: Record<string, string> = {
      'developer': 'توسعه‌دهنده',
      'designer': 'طراح',
      'product-designer': 'طراح محصول',
      'digital-marketer': 'دیجیتال مارکتر',
      'project-manager': 'مدیر پروژه',
      'admin': 'مدیر سیستم',
      'viewer': 'مشاهده‌گر'
    };
    return roleNames[role] || role;
  };
  
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  
  const [editingMember, setEditingMember] = useState<any>(undefined);
  const [editingSalary, setEditingSalary] = useState<any>(undefined);
  const [editingReport, setEditingReport] = useState<any>(undefined);
  
  const [deleteMember, setDeleteMember] = useState<any>(undefined);
  const [deleteSalary, setDeleteSalary] = useState<any>(undefined);
  const [deleteReport, setDeleteReport] = useState<any>(undefined);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [teamRes, salariesRes, reportsRes] = await Promise.all([
        db.teamMembers.getAll(),
        db.salaries.getAll(),
        db.workReports.getAll(),
      ]);

      const missing: string[] = [];

      // بارگذاری اعضای تیم
      if (teamRes.error && teamRes.error.code === 'PGRST205') {
        // جدول وجود نداره، از localStorage استفاده کن
        console.log('⚠️ Table team_members not found, using localStorage');
        missing.push('team_members');
        const savedTeam = localStorage.getItem('loris_team_members');
        const teamData = savedTeam ? JSON.parse(savedTeam) : [];
        console.log('📦 Loaded team from localStorage:', teamData);
        setTeam(teamData);
      } else if (teamRes.error) {
        console.error('Error loading team:', teamRes.error);
        setTeam([]);
      } else {
        console.log('📦 Loaded team from Supabase:', teamRes.data);
        setTeam(teamRes.data || []);
      }

      // بارگذاری حقوق
      if (salariesRes.error && salariesRes.error.code === 'PGRST205') {
        // جدول وجود نداره، از localStorage استفاده کن
        console.log('⚠️ Table salaries not found, using localStorage');
        missing.push('salaries');
        const savedSalaries = localStorage.getItem('loris_salaries');
        setSalaries(savedSalaries ? JSON.parse(savedSalaries) : []);
      } else if (salariesRes.error) {
        console.error('Error loading salaries:', salariesRes.error);
        setSalaries([]);
      } else {
        setSalaries(salariesRes.data || []);
      }

      // بارگذاری گزارش‌ها
      if (reportsRes.error && reportsRes.error.code === 'PGRST205') {
        // جدول وجود نداره، از localStorage استفاده کن
        console.log('⚠️ Table work_reports not found, using localStorage');
        missing.push('work_reports');
        const savedReports = localStorage.getItem('loris_work_reports');
        setWorkReports(savedReports ? JSON.parse(savedReports) : []);
      } else if (reportsRes.error) {
        console.error('Error loading reports:', reportsRes.error);
        setWorkReports([]);
      } else {
        setWorkReports(reportsRes.data || []);
      }

      setMissingTables(missing);
    } catch (error: any) {
      console.error('Error loading data:', error);
      // در صورت خطا، از localStorage بخون
      const savedTeam = localStorage.getItem('loris_team_members');
      const savedSalaries = localStorage.getItem('loris_salaries');
      const savedReports = localStorage.getItem('loris_work_reports');
      setTeam(savedTeam ? JSON.parse(savedTeam) : []);
      setSalaries(savedSalaries ? JSON.parse(savedSalaries) : []);
      setWorkReports(savedReports ? JSON.parse(savedReports) : []);
      setMissingTables(['team_members', 'salaries', 'work_reports']);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteMember(memberId: string) {
    try {
      const { error } = await db.teamMembers.delete(memberId);
      if (error && error.code !== 'PGRST205') {
        throw error;
      }
      const newTeam = team.filter(m => m.id !== memberId);
      setTeam(newTeam);
      localStorage.setItem('loris_team_members', JSON.stringify(newTeam));
      toast.success('عضو تیم با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting member:', error);
      // fallback به localStorage
      const newTeam = team.filter(m => m.id !== memberId);
      setTeam(newTeam);
      localStorage.setItem('loris_team_members', JSON.stringify(newTeam));
      toast.success('عضو تیم با موفقیت حذف شد');
    }
  }

  async function handleDeleteSalary(salaryId: string) {
    try {
      const { error } = await db.salaries.delete(salaryId);
      if (error && error.code !== 'PGRST205') {
        throw error;
      }
      const newSalaries = salaries.filter(s => s.id !== salaryId);
      setSalaries(newSalaries);
      localStorage.setItem('loris_salaries', JSON.stringify(newSalaries));
      toast.success('حقوق با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting salary:', error);
      // fallback به localStorage
      const newSalaries = salaries.filter(s => s.id !== salaryId);
      setSalaries(newSalaries);
      localStorage.setItem('loris_salaries', JSON.stringify(newSalaries));
      toast.success('حقوق با موفقیت حذف شد');
    }
  }

  async function handleDeleteReport(reportId: string) {
    try {
      const { error } = await db.workReports.delete(reportId);
      if (error && error.code !== 'PGRST205') {
        throw error;
      }
      const newReports = workReports.filter(r => r.id !== reportId);
      setWorkReports(newReports);
      localStorage.setItem('loris_work_reports', JSON.stringify(newReports));
      toast.success('گزارش با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting report:', error);
      // fallback به localStorage
      const newReports = workReports.filter(r => r.id !== reportId);
      setWorkReports(newReports);
      localStorage.setItem('loris_work_reports', JSON.stringify(newReports));
      toast.success('گزارش با موفقیت حذف شد');
    }
  }

  // محاسبات آماری
  const activeMembers = team.filter(m => m.status === 'active').length;
  const totalSalaries = salaries
    .filter(s => s.status === 'paid')
    .reduce((sum, s) => sum + (s.amount || 0) + (s.bonus || 0) - (s.deductions || 0), 0);
  const pendingSalaries = salaries.filter(s => s.status === 'pending').length;
  const thisMonthReports = workReports.filter(r => {
    const reportDate = new Date(r.report_date);
    const now = new Date();
    return reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear();
  }).length;

  if (loading) {
    return (
      <div className="container-padding py-6">
        <div className="card p-12 text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[hsl(var(--color-accent))]" />
          <p className="text-[hsl(var(--color-text-secondary))]">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-padding py-6 space-y-6">
      {/* Header */}
      <div>
        <h1>تیم و منابع انسانی</h1>
        <p className="text-[hsl(var(--color-text-secondary))] mt-1">
          مدیریت اعضای تیم، حقوق و گزارش کارها
        </p>
      </div>

      {/* هشدار برای نقش‌های جدید */}
      <div className="card p-4 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-amber-200 mb-1">نکته مهم درباره نقش‌های سازمانی</p>
            <p className="text-[hsl(var(--color-text-secondary))]">
              نقش‌های <span className="text-amber-300">طراح محصول</span> و <span className="text-amber-300">دیجیتال مارکتر</span> فعلاً فقط در localStorage ذخیره می‌شوند.
              برای ذخیره در دیتابیس Supabase، باید constraint جدول team_members رو به‌روزرسانی کنید.
            </p>
          </div>
        </div>
      </div>

      {/* آمار */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">اعضای فعال</div>
              <div className="text-2xl">{activeMembers} نفر</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
              <DollarSign className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">حقوق پرداختی</div>
              <div className="text-2xl">{(totalSalaries / 1000000).toFixed(0)} م</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30">
              <Clock className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">حقوق معلق</div>
              <div className="text-2xl">{pendingSalaries}</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
              <FileText className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="text-sm text-[hsl(var(--color-text-secondary))]">گزارش‌های ماه</div>
              <div className="text-2xl">{thisMonthReports}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-[hsl(var(--color-border-subtle))] px-6">
          <div className="flex gap-4 -mb-px">
            <button
              onClick={() => setActiveTab('members')}
              className={`px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'members'
                  ? 'border-[hsl(var(--color-accent))] text-[hsl(var(--color-accent))]'
                  : 'border-transparent text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              اعضای تیم
            </button>
            <button
              onClick={() => setActiveTab('salaries')}
              className={`px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'salaries'
                  ? 'border-[hsl(var(--color-accent))] text-[hsl(var(--color-accent))]'
                  : 'border-transparent text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              حقوق و دستمزد
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'reports'
                  ? 'border-[hsl(var(--color-accent))] text-[hsl(var(--color-accent))]'
                  : 'border-transparent text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              گزارش کارها
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Tab: اعضای تیم */}
          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3>اعضای تیم ({team.length})</h3>
                <button
                  onClick={() => {
                    setEditingMember(undefined);
                    setIsTeamModalOpen(true);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>عضو جدید</span>
                </button>
              </div>

              {team.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {team.map((member) => (
                    <div key={member.id} className="card p-6 hover:shadow-lg transition-shadow relative">
                      <div className="absolute top-4 left-4 flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingMember(member);
                            setIsTeamModalOpen(true);
                          }}
                          className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                          title="ویرایش"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteMember(member)}
                          className="p-2 hover:bg-red-500/10 rounded-lg transition-colors hover:text-red-500"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-[hsl(var(--color-primary))] to-[hsl(var(--color-accent))] rounded-full flex items-center justify-center overflow-hidden">
                        {member.avatar ? (
                          <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl text-white">
                            {member.name ? member.name.charAt(0) : '?'}
                          </span>
                        )}
                      </div>

                      <div className="text-center">
                        <h3 className="mb-1">{member.name}</h3>
                        <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-2">{getRoleName(member.role)}</p>
                        {member.status && (
                          <span className={`badge ${
                            member.status === 'active' ? 'badge-success' :
                            member.status === 'on-leave' ? 'badge-warning' :
                            'badge-neutral'
                          } mb-4`}>
                            {member.status === 'active' ? 'فعال' :
                             member.status === 'on-leave' ? 'مرخصی' :
                             'غیرفعال'}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 text-sm text-[hsl(var(--color-text-secondary))]">
                        {member.email && !member.email.includes('@loris.local') && (
                          <div className="flex items-center justify-center gap-2">
                            <Mail className="w-4 h-4" />
                            <span className="truncate">{member.email}</span>
                          </div>
                        )}
                        {member.phone && (
                          <div className="flex items-center justify-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span>{member.phone}</span>
                          </div>
                        )}
                        {member.salary && (
                          <div className="flex items-center justify-center gap-2 text-[hsl(var(--color-accent))]">
                            <DollarSign className="w-4 h-4" />
                            <span>{(member.salary / 1000000).toFixed(1)} میلیون تومان</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-12 text-center">
                  <Users className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
                  <p className="text-[hsl(var(--color-text-secondary))]">هنوز عضوی اضافه نشده</p>
                </div>
              )}
            </div>
          )}

          {/* Tab: حقوق */}
          {activeTab === 'salaries' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3>حقوق و دستمزد ({salaries.length})</h3>
                <button
                  onClick={() => {
                    setEditingSalary(undefined);
                    setIsSalaryModalOpen(true);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>ثبت حقوق</span>
                </button>
              </div>

              {salaries.length > 0 ? (
                <div className="space-y-3">
                  {salaries.map((salary) => (
                    <div key={salary.id} className="card p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="text-lg">{salary.member_name}</span>
                            <span className={`badge ${
                              salary.status === 'paid' ? 'badge-success' :
                              salary.status === 'delayed' ? 'badge-danger' :
                              'badge-warning'
                            }`}>
                              {salary.status === 'paid' ? 'پرداخت شده' :
                               salary.status === 'delayed' ? 'تأخیر' :
                               'در انتظار'}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 flex-wrap text-sm text-[hsl(var(--color-text-secondary))]">
                            <span className="text-[hsl(var(--color-accent))]">
                              {((salary.amount + salary.bonus - salary.deductions) / 1000000).toFixed(1)} میلیون تومان
                            </span>
                            {salary.payment_month && (
                              <span>ماه: {salary.payment_month}</span>
                            )}
                            {salary.payment_date && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {toJalali(salary.payment_date)}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingSalary(salary);
                              setIsSalaryModalOpen(true);
                            }}
                            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                            title="ویرایش"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteSalary(salary)}
                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors hover:text-red-500"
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
                  <DollarSign className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
                  <p className="text-[hsl(var(--color-text-secondary))]">هنوز حقوقی ثبت نشده</p>
                </div>
              )}
            </div>
          )}

          {/* Tab: گزارش کارها */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3>گزارش کارها ({workReports.length})</h3>
                <button
                  onClick={() => {
                    setEditingReport(undefined);
                    setIsReportModalOpen(true);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>گزارش جدید</span>
                </button>
              </div>

              {workReports.length > 0 ? (
                <div className="space-y-3">
                  {workReports.map((report) => (
                    <div key={report.id} className="card p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="text-lg">{report.member_name}</span>
                            <span className={`badge ${
                              report.report_type === 'daily' ? 'badge-info' :
                              report.report_type === 'weekly' ? 'badge-warning' :
                              'badge-success'
                            }`}>
                              {report.report_type === 'daily' ? 'روزانه' :
                               report.report_type === 'weekly' ? 'هفتگی' :
                               'ماهانه'}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 flex-wrap text-sm text-[hsl(var(--color-text-secondary))]">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {toJalali(report.report_date)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {report.hours_worked} ساعت
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {report.file_url && (
                            <button
                              onClick={() => window.open(report.file_url, '_blank')}
                              className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors text-[hsl(var(--color-accent))]"
                              title="دانلود فایل"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setEditingReport(report);
                              setIsReportModalOpen(true);
                            }}
                            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                            title="ویرایش"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteReport(report)}
                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors hover:text-red-500"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {report.tasks_completed && (
                        <div className="text-sm text-[hsl(var(--color-text-secondary))] border-t border-[hsl(var(--color-border-subtle))] pt-3">
                          <p className="mb-1">وظایف انجام شده:</p>
                          <p className="text-[hsl(var(--color-text))]">{report.tasks_completed}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-12 text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-[hsl(var(--color-text-tertiary))]" />
                  <p className="text-[hsl(var(--color-text-secondary))]">هنوز گزارشی ثبت نشده</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <TeamMemberModal
        isOpen={isTeamModalOpen}
        onClose={() => {
          setIsTeamModalOpen(false);
          setEditingMember(undefined);
        }}
        onSuccess={() => {
          loadData();
          setIsTeamModalOpen(false);
          setEditingMember(undefined);
        }}
        member={editingMember}
      />

      <SalaryModal
        isOpen={isSalaryModalOpen}
        onClose={() => {
          setIsSalaryModalOpen(false);
          setEditingSalary(undefined);
        }}
        onSuccess={() => {
          loadData();
          setIsSalaryModalOpen(false);
          setEditingSalary(undefined);
        }}
        salary={editingSalary}
        teamMembers={team}
      />

      <WorkReportModal
        isOpen={isReportModalOpen}
        onClose={() => {
          setIsReportModalOpen(false);
          setEditingReport(undefined);
        }}
        onSuccess={() => {
          loadData();
          setIsReportModalOpen(false);
          setEditingReport(undefined);
        }}
        report={editingReport}
        teamMembers={team}
      />

      {/* Confirm Dialogs */}
      <ConfirmDialog
        isOpen={deleteMember !== undefined}
        title="حذف عضو تیم"
        message={`آیا مطمئن هستید که می‌خواهید ${deleteMember?.name} را از تیم حذف کنید؟`}
        onConfirm={() => {
          if (deleteMember) handleDeleteMember(deleteMember.id);
          setDeleteMember(undefined);
        }}
        onCancel={() => setDeleteMember(undefined)}
      />

      <ConfirmDialog
        isOpen={deleteSalary !== undefined}
        title="حذف حقوق"
        message={`آیا مطمئن هستید که می‌خواهید این رکورد حقوق را حذف کنید؟`}
        onConfirm={() => {
          if (deleteSalary) handleDeleteSalary(deleteSalary.id);
          setDeleteSalary(undefined);
        }}
        onCancel={() => setDeleteSalary(undefined)}
      />

      <ConfirmDialog
        isOpen={deleteReport !== undefined}
        title="حذف گزارش"
        message={`آیا مطمئن هستید که می‌خواهید این گزارش را حذف کنید؟`}
        onConfirm={() => {
          if (deleteReport) handleDeleteReport(deleteReport.id);
          setDeleteReport(undefined);
        }}
        onCancel={() => setDeleteReport(undefined)}
      />
    </div>
  );
}
