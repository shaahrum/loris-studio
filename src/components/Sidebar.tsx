import { Home, Users, FolderKanban, Calendar, FileText, UsersRound, Lightbulb, Package, Settings, X, TrendingUp } from 'lucide-react';
import { Logo } from './Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Sidebar({ isOpen, onClose, currentPage, onNavigate }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'داشبورد', icon: Home },
    { id: 'crm', label: 'مشتریان و لیدها', icon: Users },
    { id: 'projects', label: 'پروژه‌ها', icon: FolderKanban },
    { id: 'calendar', label: 'جلسات', icon: Calendar },
    { id: 'finance', label: 'قراردادها و مالی', icon: FileText },
    { id: 'team', label: 'تیم و HR', icon: UsersRound },
    { id: 'ideas', label: 'ایده‌ها', icon: Lightbulb },
    { id: 'products', label: 'محصولات و R&D', icon: Package },
    { id: 'roadmap', label: 'نقشه راه و برنامه‌ریزی', icon: TrendingUp },
    { id: 'settings', label: 'تنظیمات', icon: Settings },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 right-0 h-screen
          glass border-l border-[hsl(var(--color-border-subtle))]
          w-72 z-50 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
          flex flex-col
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-[hsl(var(--color-border-subtle))] flex items-center justify-between">
          <Logo />
          <button
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-xl transition-colors text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onNavigate(item.id);
                      if (window.innerWidth < 1024) {
                        onClose();
                      }
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-xl
                      transition-all duration-200 text-right
                      ${
                        isActive
                          ? 'bg-[hsl(var(--color-primary))] text-white shadow-lg shadow-blue-500/30'
                          : 'hover:bg-[hsl(var(--color-bg-tertiary))] text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[hsl(var(--color-border-subtle))]">
          <div className="text-center text-xs text-[hsl(var(--color-text-tertiary))]">
            Loris Studio OS v1.0
          </div>
        </div>
      </aside>
    </>
  );
}