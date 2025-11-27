import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Login } from './components/Login';
import { DashboardWithSupabase } from './components/DashboardWithSupabase';
import { CRMListWithSupabase } from './components/CRMListWithSupabase';
import { CRMDetail } from './components/CRMDetail';
import { ProjectsListWithSupabase } from './components/ProjectsListWithSupabase';
import { ProjectDetailWithSupabase } from './components/ProjectDetailWithSupabase';
import { CalendarView } from './components/CalendarView';
import { FinanceWithSupabase } from './components/FinanceWithSupabase';
import { TeamWithSupabase } from './components/TeamWithSupabase';
import { IdeasWithSupabase } from './components/IdeasWithSupabase';
import { ProductsWithSupabase } from './components/ProductsWithSupabase';
import { RoadmapWithSupabase } from './components/RoadmapWithSupabase';
import { SettingsWithSupabase } from './components/SettingsWithSupabase';
import { SupabaseSetupGuide } from './components/SupabaseSetupGuide';
import { ToastProvider } from './contexts/ToastContext';
import { ConfirmProvider } from './contexts/ConfirmContext';
import { isSupabaseConfigured } from './lib/supabase';
import { Customer, Project, User } from './types';
import { db } from './lib/supabase';

export default function App() {
  // اگه Supabase تنظیم نشد، صفحه راهنما رو نشون بده
  if (!isSupabaseConfigured) {
    return <SupabaseSetupGuide />;
  }

  return (
    <ToastProvider>
      <ConfirmProvider>
        <AppContent />
      </ConfirmProvider>
    </ToastProvider>
  );
}

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Load user from localStorage or session
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // بررسی session در هنگام لود
  useEffect(() => {
    const savedSession = localStorage.getItem('loris_session');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        // بررسی اعتبار session (مثلاً expire time)
        if (session.user && session.expiresAt > Date.now()) {
          setCurrentUser(session.user);
          setIsAuthenticated(true);
        } else {
          // Session منقضی شده
          localStorage.removeItem('loris_session');
        }
      } catch (e) {
        console.error('Error parsing session:', e);
        localStorage.removeItem('loris_session');
      }
    }
    setLoading(false);
  }, []);

  // Initialize storage bucket on app startup
  useEffect(() => {
    const initStorage = async () => {
      try {
        console.log('🚀 Initializing storage on app startup...');
        const { projectId, publicAnonKey } = await import('./utils/supabase/info.tsx');
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/init-storage`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json',
            },
          }
        );
        const result = await response.json();
        if (response.ok) {
          console.log('✅ Storage auto-initialized:', result.message);
          if (result.alreadyExists) {
            console.log('ℹ️ Bucket was already available');
          } else if (result.verified) {
            console.log('✅ Bucket created and verified');
          } else {
            console.log('⚠️ Bucket created but may need time to propagate');
          }
        } else {
          console.warn('⚠️ Storage initialization failed:', result.error);
          console.log('💡 Storage will be initialized on first file upload');
        }
      } catch (error: any) {
        // Silent fail - not critical for app startup
        console.log('⚙️ Storage will be initialized on first file upload');
        console.log('Error details:', error.message);
      }
    };
    
    initStorage();
  }, []);

  // Save session to localStorage whenever user changes
  useEffect(() => {
    if (currentUser && isAuthenticated) {
      const session = {
        user: currentUser,
        expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 روز
      };
      localStorage.setItem('loris_session', JSON.stringify(session));
      console.log('💾 Session auto-saved:', currentUser);
    }
  }, [currentUser, isAuthenticated]);

  const handleLogin = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    
    try {
      // 1️⃣ ابتدا سعی کن از Supabase لاگین کنی
      console.log('🔐 Attempting Supabase login...');
      const { data: supabaseUser, error: supabaseError } = await db.users.login(email, password);
      
      if (!supabaseError && supabaseUser) {
        // ✅ Login موفق از Supabase
        console.log('✅ Supabase login successful');
        const userFromDb: User = {
          id: supabaseUser.id,
          name: supabaseUser.name,
          email: supabaseUser.email,
          role: supabaseUser.role,
          location: supabaseUser.location,
          phone: supabaseUser.phone,
          bio: supabaseUser.bio,
          avatar: supabaseUser.avatar
        };
        
        setCurrentUser(userFromDb);
        setIsAuthenticated(true);
        localStorage.removeItem('loris_user_profile');
        setLoading(false);
        return { success: true };
      }
      
      // 2️⃣ اگه Supabase کار نکرد، از کاربرهای پیش‌فرض استفاده کن
      console.log('⚠️ Supabase login failed, checking default users...');
      const { findUserByCredentials } = await import('./lib/defaultUsers');
      const defaultUser = findUserByCredentials(email, password);
      
      if (defaultUser) {
        // ✅ کاربر پیش‌فرض پیدا شد
        console.log('✅ Default user login successful:', defaultUser.name);
        const user: User = {
          id: defaultUser.id,
          name: defaultUser.name,
          email: defaultUser.email,
          role: defaultUser.role,
          location: defaultUser.location,
          phone: defaultUser.phone,
          bio: defaultUser.bio,
          avatar: defaultUser.avatar
        };
        
        setCurrentUser(user);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }
      
      // 3️⃣ اگه کاربر پیش‌فرض هم نبود، چک کن که آیا localStorage backup داره
      console.log('⚠️ Default user not found, checking localStorage...');
      const savedProfile = localStorage.getItem('loris_user_profile');
      if (savedProfile) {
        try {
          const profile = JSON.parse(savedProfile);
          if (profile.email.toLowerCase() === email.toLowerCase()) {
            console.log('✅ Using profile from localStorage');
            setCurrentUser(profile);
            setIsAuthenticated(true);
            setLoading(false);
            return { success: true };
          }
        } catch (e) {
          console.error('Error parsing saved profile:', e);
        }
      }
      
      // ❌ هیچ کدوم کار نکرد - لاگین ناموفق
      console.log('❌ Login failed: Invalid credentials');
      setLoading(false);
      return { 
        success: false, 
        error: 'ایمیل یا رمز عبور اشتباه است' 
      };
      
    } catch (error) {
      console.error('💥 Login error:', error);
      setLoading(false);
      return { 
        success: false, 
        error: 'خطا در اتصال به سرور' 
      };
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('loris_session');
    localStorage.removeItem('loris_user_profile');
    setCurrentPage('dashboard');
  };

  const handleUpdateUser = async (updates: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'کاربری یافت نشد' };
    }

    console.log('🔄 handleUpdateUser called with:', updates);
    console.log('👤 Current user:', currentUser);

    try {
      // ��پدیت در دیتابیس
      console.log('📡 Attempting database update...');
      const { data, error } = await db.users.update(currentUser.id, updates);
      
      console.log('📊 Database response:', { data, error });
      
      if (error) {
        console.error('❌ Database update error:', error);
        
        // اگه جدول users نباشه، در localStorage ذخیره کن
        const updatedUser = { ...currentUser, ...updates };
        setCurrentUser(updatedUser);
        
        // ذخیره هم‌زمان در session و backup
        const session = {
          user: updatedUser,
          expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
        };
        localStorage.setItem('loris_session', JSON.stringify(session));
        localStorage.setItem('loris_user_profile', JSON.stringify(updatedUser));
        console.log('💾 Saved to localStorage backup and session:', updatedUser);
        
        return { success: true };
      }

      if (data) {
        // موفق - اطلاعات از دیتابی��
        console.log('✅ Database update successful, data:', data);
        setCurrentUser(data);
        
        // آپدیت session
        const session = {
          user: data,
          expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
        };
        localStorage.setItem('loris_session', JSON.stringify(session));
        
        // حذف localStorage backup چون دیتابیس کار میکنه
        localStorage.removeItem('loris_user_profile');
        console.log('🗑️ Removed localStorage backup, updated session');
        
        return { success: true };
      } else {
        // اگه جدول نباشه، فقط local آپدیت کن
        console.log('⚠️ No data returned, using local update');
        const updatedUser = { ...currentUser, ...updates };
        setCurrentUser(updatedUser);
        
        // ذخیره هم‌زمان در session و backup
        const session = {
          user: updatedUser,
          expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
        };
        localStorage.setItem('loris_session', JSON.stringify(session));
        localStorage.setItem('loris_user_profile', JSON.stringify(updatedUser));
        console.log('💾 Saved to localStorage and session:', updatedUser);
        
        return { success: true };
      }
    } catch (error) {
      console.error('💥 Error updating user:', error);
      
      // در صورت خطا، در localStorage ذخیره کن
      const updatedUser = { ...currentUser, ...updates };
      setCurrentUser(updatedUser);
      
      // ذخیره هم‌زمان در session و backup
      const session = {
        user: updatedUser,
        expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
      };
      localStorage.setItem('loris_session', JSON.stringify(session));
      localStorage.setItem('loris_user_profile', JSON.stringify(updatedUser));
      console.log('💾 Saved to localStorage and session after error:', updatedUser);
      
      return { success: true };
    }
  };

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleBackFromCustomer = () => {
    setSelectedCustomer(null);
  };

  const handleViewProject = (project: Project) => {
    setSelectedProjectId(project.id);
  };

  const handleBackFromProject = () => {
    setSelectedProjectId(null);
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setSelectedCustomer(null);
    setSelectedProjectId(null);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex bg-[hsl(var(--color-bg))]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onMenuClick={() => setSidebarOpen(true)}
          user={currentUser}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />

        <main className="flex-1 overflow-y-auto">
          {currentPage === 'dashboard' && <DashboardWithSupabase />}
          
          {currentPage === 'crm' && !selectedCustomer && (
            <CRMListWithSupabase onViewCustomer={handleViewCustomer} />
          )}
          {currentPage === 'crm' && selectedCustomer && (
            <CRMDetail customer={selectedCustomer} onBack={handleBackFromCustomer} />
          )}
          
          {currentPage === 'projects' && !selectedProjectId && (
            <ProjectsListWithSupabase onViewProject={handleViewProject} />
          )}
          {currentPage === 'projects' && selectedProjectId && (
            <ProjectDetailWithSupabase projectId={selectedProjectId} onBack={handleBackFromProject} />
          )}
          
          {currentPage === 'calendar' && <CalendarView />}
          {currentPage === 'finance' && <FinanceWithSupabase />}
          {currentPage === 'team' && <TeamWithSupabase />}
          {currentPage === 'ideas' && <IdeasWithSupabase />}
          {currentPage === 'products' && <ProductsWithSupabase />}
          {currentPage === 'roadmap' && <RoadmapWithSupabase />}
          {currentPage === 'settings' && (
            <SettingsWithSupabase 
              currentUser={currentUser}
              onUpdateUser={handleUpdateUser}
            />
          )}
        </main>
      </div>
    </div>
  );
}