import { useState } from 'react';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const result = await onLogin(email, password);
      if (!result.success) {
        setError(result.error || 'خطا در ورود به سیستم');
      }
    } catch (err) {
      setError('خطا در اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--color-bg))] p-4">
      <div className="w-full max-w-md">
        {/* Login Card */}
        <div className="card-elevated p-8 md:p-12">
          {/* Logo & Title */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center">
              <span className="text-3xl text-white font-bold">L</span>
            </div>
            <h1 className="text-3xl mb-2 bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Loris Studio OS
            </h1>
            <p className="text-[hsl(var(--color-text-secondary))]">
              ورود به سیستم مدیریتی
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm mb-2">ایمیل</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@loris.studio"
                  className="input-field pr-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2">رمز عبور</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-text-secondary))]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pr-10 pl-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'در حال ورود...' : 'ورود به سیستم'}
            </button>
          </form>

          {/* Demo Accounts */}
          <div className="mt-6 space-y-3">
            <p className="text-sm text-center text-[hsl(var(--color-text-secondary))]">
              حساب‌های آزمایشی:
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-2 rounded-lg bg-[hsl(var(--color-bg-secondary))]">
                <span className="text-[hsl(var(--color-text-secondary))]">مدیرعامل:</span>
                <span className="text-[hsl(var(--color-text))] font-mono">admin@loris.studio / admin123</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-[hsl(var(--color-bg-secondary))]">
                <span className="text-[hsl(var(--color-text-secondary))]">مدیر پروژه:</span>
                <span className="text-[hsl(var(--color-text))] font-mono">manager@loris.studio / manager123</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-[hsl(var(--color-bg-secondary))]">
                <span className="text-[hsl(var(--color-text-secondary))]">توسعه‌دهنده:</span>
                <span className="text-[hsl(var(--color-text))] font-mono">dev@loris.studio / dev123</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-[hsl(var(--color-text-secondary))]">
          <p>سیستم مدیریت جامع پروژه، CRM و امور مالی</p>
        </div>
      </div>
    </div>
  );
}