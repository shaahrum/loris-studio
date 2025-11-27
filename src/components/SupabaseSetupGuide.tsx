import { useState } from 'react';
import { ExternalLink, Copy, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export function SupabaseSetupGuide() {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-2xl mb-4">
            <AlertCircle className="w-10 h-10 text-cyan-400" />
          </div>
          <h1 className="text-3xl mb-2 text-white">
            خوش اومدی به Loris Studio OS! 👋
          </h1>
          <p className="text-gray-400">
            برای شروع، باید اپ رو به دیتابیس Supabase وصل کنی
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#121828] border border-gray-800 rounded-2xl p-8 space-y-8">
          {/* Step 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-cyan-500/20 text-cyan-400 rounded-lg">
                1
              </div>
              <h2 className="text-xl text-white">برو به داشبورد Supabase</h2>
            </div>
            <div className="mr-11">
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
              >
                <span>باز کردن Supabase Dashboard</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-sm text-gray-400 mt-2">
                اگه حساب نداری، یه حساب رایگان بساز
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-cyan-500/20 text-cyan-400 rounded-lg">
                2
              </div>
              <h2 className="text-xl text-white">پروژه خودت رو انتخاب کن</h2>
            </div>
            <div className="mr-11 space-y-3">
              <p className="text-gray-300">
                بعد از لاگین، روی پروژه‌ات کلیک کن (یا یه پروژه جدید بساز)
              </p>
              <p className="text-gray-300">
                سپس از منوی سمت چپ:
              </p>
              <div className="bg-[#0A0F1E] border border-gray-800 rounded-lg p-4 space-y-2">
                <div className="text-gray-300">⚙️ <strong>Settings</strong></div>
                <div className="mr-6 text-gray-300">└─ 🔌 <strong>API</strong></div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-cyan-500/20 text-cyan-400 rounded-lg">
                3
              </div>
              <h2 className="text-xl text-white">کپی کردن اطلاعات</h2>
            </div>
            <div className="mr-11 space-y-4">
              {/* Project URL */}
              <div className="space-y-2">
                <p className="text-gray-300">
                  <strong>الف) Project URL</strong>
                </p>
                <div className="bg-[#0A0F1E] border border-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <code className="text-sm text-gray-400">Configuration → Project URL</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-cyan-400 text-sm">
                      https://xxxxxxxxxxxxx.supabase.co
                    </code>
                    <button
                      onClick={() => copyToClipboard('https://xxxxxxxxxxxxx.supabase.co', 'url')}
                      className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                      title="کپی"
                    >
                      {copied === 'url' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    👆 این مثاله! از داشبورد خودت کپی کن
                  </p>
                </div>
              </div>

              {/* Anon Key */}
              <div className="space-y-2">
                <p className="text-gray-300">
                  <strong>ب) anon public key</strong>
                </p>
                <div className="bg-[#0A0F1E] border border-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <code className="text-sm text-gray-400">Project API keys → anon public</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-cyan-400 text-sm break-all">
                      eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                    </code>
                    <button
                      onClick={() => copyToClipboard('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', 'key')}
                      className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                      title="کپی"
                    >
                      {copied === 'key' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    👆 این مثاله! از داشبورد خودت کپی کن
                  </p>
                  <p className="text-xs text-yellow-500 mt-2">
                    ⚠️ اگه مخفیه، اول روی "Reveal" کلیک کن
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-cyan-500/20 text-cyan-400 rounded-lg">
                4
              </div>
              <h2 className="text-xl text-white">قرار دادن در کد</h2>
            </div>
            <div className="mr-11 space-y-3">
              <p className="text-gray-300">
                باز کن فایل: <code className="text-cyan-400 bg-[#0A0F1E] px-2 py-1 rounded">lib/supabase.ts</code>
              </p>
              <div className="bg-[#0A0F1E] border border-gray-800 rounded-lg p-4 space-y-3">
                <p className="text-gray-300">پیدا کن خط 8 و 9:</p>
                <pre className="text-sm text-gray-400 overflow-x-auto">
{`const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';`}
                </pre>
                <div className="border-t border-gray-800 pt-3">
                  <p className="text-gray-300 mb-2">عوضشون کن با اطلاعات واقعی:</p>
                  <pre className="text-sm text-cyan-400 overflow-x-auto">
{`const supabaseUrl = 'https://xxxxx.supabase.co';
const supabaseAnonKey = 'eyJhbGci...';`}
                  </pre>
                </div>
              </div>
              <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-200">
                  حتماً ' ' رو نگه دار و کل URL و Key رو قرار بده
                </p>
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-green-500/20 text-green-400 rounded-lg">
                ✓
              </div>
              <h2 className="text-xl text-white">ذخیره کن!</h2>
            </div>
            <div className="mr-11">
              <p className="text-gray-300">
                فایل رو Save کن (<kbd className="px-2 py-1 bg-[#0A0F1E] border border-gray-800 rounded text-sm">Ctrl+S</kbd>) و صفحه خودش Refresh می‌شه
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center space-y-2">
          <p className="text-gray-400 text-sm">
            نیاز به کمک بیشتر؟
          </p>
          <div className="flex items-center justify-center gap-4 text-sm">
            <a
              href="https://supabase.com/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-1"
            >
              <span>مستندات Supabase</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}