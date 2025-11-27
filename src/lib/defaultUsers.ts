// 👥 کاربرهای پیش‌فرض برای لاگین (Demo Users)

export interface DefaultUser {
  id: string;
  email: string;
  password: string;
  name: string;
  role: string;
  location: string;
  phone: string;
  bio: string;
  avatar: string;
}

export const DEFAULT_USERS: DefaultUser[] = [
  {
    id: '1',
    email: 'admin@loris.studio',
    password: 'admin123',
    name: 'شاهرام رضایی',
    role: 'مدیرعامل',
    location: 'تهران، ایران',
    phone: '09121234567',
    bio: 'مدیرعامل و بنیان‌گذار لوریس استودیو. متخصص در طراحی UI/UX و مدیریت پروژه.',
    avatar: '',
  },
  {
    id: '2',
    email: 'manager@loris.studio',
    password: 'manager123',
    name: 'سارا احمدی',
    role: 'مدیر پروژه',
    location: 'تهران، ایران',
    phone: '09129876543',
    bio: 'مدیر پروژه ارشد با 8 سال سابقه در مدیریت تیم‌های چندملیتی.',
    avatar: '',
  },
  {
    id: '3',
    email: 'dev@loris.studio',
    password: 'dev123',
    name: 'علی محمدی',
    role: 'توسعه‌دهنده ارشد',
    location: 'اصفهان، ایران',
    phone: '09131234567',
    bio: 'توسعه‌دهنده فول‌استک با تخصص در React، Node.js و طراحی سیستم.',
    avatar: '',
  },
  {
    id: '4',
    email: 'designer@loris.studio',
    password: 'design123',
    name: 'نگار حسینی',
    role: 'طراح UI/UX',
    location: 'شیراز، ایران',
    phone: '09171234567',
    bio: 'طراح خلاق با تمرکز بر تجربه کاربری و طراحی رابط کاربری مدرن.',
    avatar: '',
  },
  {
    id: '5',
    email: 'test@loris.studio',
    password: 'test123',
    name: 'کاربر تست',
    role: 'کاربر',
    location: '',
    phone: '',
    bio: 'حساب کاربری تست برای آزمایش سیستم',
    avatar: '',
  },
];

/**
 * پیدا کردن کاربر با ایمیل و پسورد
 */
export function findUserByCredentials(email: string, password: string): DefaultUser | null {
  const user = DEFAULT_USERS.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  return user || null;
}

/**
 * پیدا کردن کاربر با ایمیل
 */
export function findUserByEmail(email: string): DefaultUser | null {
  const user = DEFAULT_USERS.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  return user || null;
}

/**
 * چک کردن اینکه آیا کاربر با این ایمیل وجود دارد
 */
export function userExists(email: string): boolean {
  return DEFAULT_USERS.some(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
}
