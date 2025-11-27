import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Login } from './components/Login';
import { ToastProvider } from './contexts/ToastContext';
import { ConfirmProvider } from './contexts/ConfirmContext';
import { isSupabaseConfigured } from './lib/supabase';
import { SupabaseSetupGuide } from './components/SupabaseSetupGuide';

export default function App() {
  // اگه Supabase تنظیم نشده، صفحه راهنما رو نشون بده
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

  const currentUser = {
    id: '1',
    name: 'شاهرام رضایی',
    email: 'shahram@loris.studio',
    role: 'مدیر فنی',
    location: 'تهران',
  };

  const handleLogin = (email: string, password: string) => {
    setIsAuthenticated(true);
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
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
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="card p-8 text-center">
            <h1 className="text-3xl mb-4">خوش آمدید به Loris Studio OS</h1>
            <p className="text-[hsl(var(--color-text-secondary))] mb-6">
              صفحه: {currentPage}
            </p>
            <div className="space-y-2">
              <p>✅ لاگین کار می‌کنه</p>
              <p>✅ Sidebar کار می‌کنه</p>
              <p>✅ TopBar کار می‌کنه</p>
              <p className="text-yellow-500 mt-4">
                🔧 الان دارم صفحات رو یکی یکی وصل می‌کنم...
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
