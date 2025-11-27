import { Customer, Project, Meeting, Contract, Payment, TeamMember, Idea, Product, Task } from '../types';

export const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'علی احمدی',
    company: 'شرکت فناوری پارس',
    email: 'ali@parstech.com',
    phone: '09121234567',
    status: 'active',
    stage: 'negotiation',
    value: 250000000,
    assignedTo: 'شاهرام',
    createdAt: '1403/08/15',
    brief: 'طراحی و توسعه اپلیکیشن موبایل فروشگاهی با پنل مدیریت',
    notes: 'مشتری علاقه‌مند به استفاده از تکنولوژی‌های جدید'
  },
  {
    id: '2',
    name: 'مریم کریمی',
    company: 'آژانس تبلیغاتی نگین',
    email: 'maryam@negin.com',
    phone: '09129876543',
    status: 'active',
    stage: 'proposal',
    value: 180000000,
    assignedTo: 'رضا',
    createdAt: '1403/08/20',
    brief: 'ریدیزاین وبسایت و برندینگ',
  },
  {
    id: '3',
    name: 'حسین محمدی',
    company: 'استارتاپ رشد',
    email: 'hossein@roshd.io',
    phone: '09131111111',
    status: 'lead',
    stage: 'qualification',
    value: 150000000,
    assignedTo: 'سارا',
    createdAt: '1403/09/01',
    brief: 'توسعه MVP برای پلتفرم آموزشی',
  },
  {
    id: '4',
    name: 'فاطمه رضایی',
    company: 'شرکت بازرگانی سپهر',
    email: 'fateme@sepehr.com',
    phone: '09141234567',
    status: 'active',
    stage: 'closed',
    value: 320000000,
    assignedTo: 'شاهرام',
    createdAt: '1403/07/10',
    brief: 'سیستم مدیریت انبار و فروش',
  },
];

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'اپلیکیشن فروشگاهی پارس',
    customer: 'شرکت فناوری پارس',
    status: 'in-progress',
    progress: 65,
    startDate: '1403/08/20',
    endDate: '1403/11/30',
    budget: 250000000,
    team: ['شاهرام', 'رضا', 'سارا'],
    description: 'توسعه اپلیکیشن موبایل فروشگاهی با React Native'
  },
  {
    id: '2',
    name: 'ریدیزاین وبسایت نگین',
    customer: 'آژانس تبلیغاتی نگین',
    status: 'planning',
    progress: 20,
    startDate: '1403/09/05',
    endDate: '1403/10/15',
    budget: 180000000,
    team: ['محمد', 'نیلوفر'],
    description: 'طراحی مجدد و پیاده‌سازی وبسایت با Next.js'
  },
  {
    id: '3',
    name: 'پلتفرم آموزشی رشد',
    customer: 'استارتاپ رشد',
    status: 'in-progress',
    progress: 45,
    startDate: '1403/09/10',
    endDate: '1403/12/20',
    budget: 150000000,
    team: ['سارا', 'علی'],
    description: 'ساخت MVP پلتفرم آموزشی آنلاین'
  },
  {
    id: '4',
    name: 'سیستم مدیریت انبار سپهر',
    customer: 'شرکت بازرگانی سپهر',
    status: 'review',
    progress: 90,
    startDate: '1403/07/15',
    endDate: '1403/09/30',
    budget: 320000000,
    team: ['شاهرام', 'رضا', 'محمد'],
    description: 'سیستم جامع مدیریت انبار و فروش'
  },
];

export const mockMeetings: Meeting[] = [
  {
    id: '1',
    title: 'جلسه کیک‌آف پروژه پارس',
    date: '1403/09/15',
    time: '10:00',
    duration: 90,
    attendees: ['شاهرام', 'رضا', 'علی احمدی'],
    location: 'دفتر تهران',
    type: 'client',
    status: 'scheduled'
  },
  {
    id: '2',
    title: 'بررسی پیشرفت پروژه‌ها',
    date: '1403/09/16',
    time: '14:00',
    duration: 60,
    attendees: ['شاهرام', 'رضا', 'سارا', 'محمد'],
    location: 'آنلاین',
    type: 'internal',
    status: 'scheduled'
  },
  {
    id: '3',
    title: 'ارائه پروپوزال به نگین',
    date: '1403/09/18',
    time: '11:00',
    duration: 120,
    attendees: ['محمد', 'نیلوفر', 'مریم کریمی'],
    location: 'دفتر مشتری',
    type: 'client',
    status: 'scheduled'
  },
];

export const mockContracts: Contract[] = [
  {
    id: '1',
    title: 'قرارداد توسعه اپلیکیشن پارس',
    customer: 'شرکت فناوری پارس',
    amount: 250000000,
    status: 'signed',
    startDate: '1403/08/20',
    endDate: '1403/11/30',
    paymentTerms: '5 پرداخت ماهانه'
  },
  {
    id: '2',
    title: 'قرارداد ریدیزاین نگین',
    customer: 'آژانس تبلیغاتی نگین',
    amount: 180000000,
    status: 'sent',
    startDate: '1403/09/05',
    endDate: '1403/10/15',
    paymentTerms: '3 پرداخت'
  },
  {
    id: '3',
    title: 'قرارداد سیستم سپهر',
    customer: 'شرکت بازرگانی سپهر',
    amount: 320000000,
    status: 'signed',
    startDate: '1403/07/15',
    endDate: '1403/09/30',
    paymentTerms: '50% پیش‌پرداخت، 50% تحویل'
  },
];

export const mockPayments: Payment[] = [
  {
    id: '1',
    contract: 'قرارداد توسعه اپلیکیشن پارس',
    amount: 50000000,
    dueDate: '1403/09/20',
    status: 'pending'
  },
  {
    id: '2',
    contract: 'قرارداد سیستم سپهر',
    amount: 160000000,
    dueDate: '1403/09/30',
    status: 'pending'
  },
  {
    id: '3',
    contract: 'قرارداد توسعه اپلیکیشن پارس',
    amount: 50000000,
    dueDate: '1403/08/20',
    paidDate: '1403/08/20',
    status: 'paid'
  },
];

export const mockTeam: TeamMember[] = [
  {
    id: '1',
    name: 'شاهرام رضایی',
    role: 'مدیر فنی',
    department: 'توسعه',
    email: 'shahram@loris.studio',
    phone: '09121111111',
    startDate: '1400/01/01',
    status: 'active'
  },
  {
    id: '2',
    name: 'رضا احمدی',
    role: 'توسعه‌دهنده ارشد',
    department: 'توسعه',
    email: 'reza@loris.studio',
    phone: '09122222222',
    startDate: '1400/03/15',
    status: 'active'
  },
  {
    id: '3',
    name: 'سارا کریمی',
    role: 'طراح UI/UX',
    department: 'طراحی',
    email: 'sara@loris.studio',
    phone: '09123333333',
    startDate: '1401/02/10',
    status: 'active'
  },
  {
    id: '4',
    name: 'محمد حسینی',
    role: 'مدیر پروژه',
    department: 'مدیریت',
    email: 'mohammad@loris.studio',
    phone: '09124444444',
    startDate: '1400/06/01',
    status: 'active'
  },
  {
    id: '5',
    name: 'نیلوفر صادقی',
    role: 'طراح گرافیک',
    department: 'طراحی',
    email: 'niloofar@loris.studio',
    phone: '09125555555',
    startDate: '1401/08/20',
    status: 'active'
  },
  {
    id: '6',
    name: 'علی محمدی',
    role: 'توسعه‌دهنده فرانت‌اند',
    department: 'توسعه',
    email: 'ali@loris.studio',
    phone: '09126666666',
    startDate: '1402/01/05',
    status: 'active'
  },
];

export const mockIdeas: Idea[] = [
  {
    id: '1',
    title: 'پلتفرم مدیریت پروژه اختصاصی',
    description: 'ساخت یک سیستم مدیریت پروژه داخلی با قابلیت‌های سفارشی',
    category: 'محصول',
    priority: 'high',
    status: 'reviewing',
    createdBy: 'شاهرام',
    createdAt: '1403/08/25'
  },
  {
    id: '2',
    title: 'سیستم تایم‌تراکینگ خودکار',
    description: 'ابزاری برای ثبت خودکار زمان کار بر روی پروژه‌ها',
    category: 'ابزار',
    priority: 'medium',
    status: 'new',
    createdBy: 'رضا',
    createdAt: '1403/09/01'
  },
  {
    id: '3',
    title: 'اپلیکیشن موبایل مدیریت تیم',
    description: 'نسخه موبایل برای مدیریت سریع پروژه‌ها و تیم',
    category: 'محصول',
    priority: 'high',
    status: 'approved',
    createdBy: 'سارا',
    createdAt: '1403/08/30'
  },
];

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Loris Studio OS',
    description: 'سیستم عامل مدیریتی داخلی شرکت',
    status: 'development',
    version: '1.0.0',
    roadmap: [
      { id: '1', title: 'فاز 1: داشبورد و CRM', status: 'completed', dueDate: '1403/09/01' },
      { id: '2', title: 'فاز 2: مدیریت پروژه', status: 'in-progress', dueDate: '1403/10/01' },
      { id: '3', title: 'فاز 3: امور مالی', status: 'planned', dueDate: '1403/11/01' },
      { id: '4', title: 'فاز 4: منابع انسانی', status: 'planned', dueDate: '1403/12/01' },
    ]
  },
  {
    id: '2',
    name: 'Loris Design System',
    description: 'سیستم طراحی یکپارچه برای پروژه‌های شرکت',
    status: 'launched',
    version: '2.1.0',
    roadmap: [
      { id: '1', title: 'نسخه 2.0', status: 'completed', dueDate: '1403/07/01' },
      { id: '2', title: 'نسخه 2.1', status: 'completed', dueDate: '1403/08/15' },
      { id: '3', title: 'نسخه 2.2', status: 'in-progress', dueDate: '1403/10/01' },
    ]
  },
];

export const mockTasks: Task[] = [
  {
    id: '1',
    title: 'طراحی رابط کاربری صفحه اصلی',
    description: 'طراحی UI برای صفحه اصلی اپلیکیشن',
    projectId: '1',
    assignedTo: 'سارا',
    status: 'done',
    priority: 'high',
    dueDate: '1403/09/05'
  },
  {
    id: '2',
    title: 'پیاده‌سازی API احراز هویت',
    description: 'توسعه API برای سیستم لاگین و ثبت‌نام',
    projectId: '1',
    assignedTo: 'رضا',
    status: 'in-progress',
    priority: 'high',
    dueDate: '1403/09/10'
  },
  {
    id: '3',
    title: 'تست واحد کامپوننت‌ها',
    description: 'نوشتن تست‌های واحد برای کامپوننت‌های اصلی',
    projectId: '1',
    assignedTo: 'علی',
    status: 'todo',
    priority: 'medium',
    dueDate: '1403/09/15'
  },
  {
    id: '4',
    title: 'بهینه‌سازی عملکرد دیتابیس',
    description: 'بررسی و بهینه‌سازی کوئری‌های دیتابیس',
    projectId: '1',
    assignedTo: 'رضا',
    status: 'review',
    priority: 'medium',
    dueDate: '1403/09/12'
  },
];
