import { AlertCircle, Database, ExternalLink, CheckCircle2 } from 'lucide-react';

interface DatabaseSetupNoticeProps {
  missingTables?: string[];
  onDismiss?: () => void;
}

export function DatabaseSetupNotice({ missingTables = [], onDismiss }: DatabaseSetupNoticeProps) {
  if (missingTables.length === 0) return null;

  const tableSchemas: Record<string, string> = {
    'team_members': '/docs/HR_SCHEMA.md',
    'salaries': '/docs/HR_SCHEMA.md',
    'work_reports': '/docs/HR_SCHEMA.md',
    'ideas': '/docs/IDEAS_PRODUCTS_SCHEMA.md',
    'products': '/docs/IDEAS_PRODUCTS_SCHEMA.md',
    'contracts': '/docs/CONTRACTS_PAYMENTS_SCHEMA.md',
    'payments': '/docs/CONTRACTS_PAYMENTS_SCHEMA.md',
  };

  return (
    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-5 mb-6">
      <div className="flex items-start gap-4">
        <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="mb-2 text-yellow-400">⚠️ جداول دیتابیس یافت نشد</h4>
          <p className="text-sm text-[hsl(var(--color-text-secondary))] mb-3">
            برای استفاده کامل از سیستم، باید جداول زیر را در Supabase ایجاد کنید.
            در حال حاضر داده‌ها فقط در localStorage ذخیره می‌شوند.
          </p>
          
          <div className="space-y-2 mb-4">
            {missingTables.map((table) => (
              <div key={table} className="flex items-center gap-2 text-sm">
                <Database className="w-4 h-4 text-yellow-400" />
                <code className="px-2 py-1 bg-black/20 rounded text-yellow-300">{table}</code>
                {tableSchemas[table] && (
                  <a 
                    href={tableSchemas[table]} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[hsl(var(--color-accent))] hover:underline flex items-center gap-1"
                  >
                    <span>Schema</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="bg-black/20 rounded-lg p-4 mb-3">
            <h5 className="text-sm mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span>راهنمای سریع:</span>
            </h5>
            <ol className="text-sm space-y-1 text-[hsl(var(--color-text-secondary))] mr-4">
              <li>1. به Supabase SQL Editor بروید</li>
              <li>2. فایل Schema مربوطه را از پوشه <code>/docs</code> باز کنید</li>
              <li>3. کوئری‌های SQL را در SQL Editor اجرا کنید</li>
              <li>4. صفحه را Refresh کنید</li>
            </ol>
          </div>

          <p className="text-xs text-[hsl(var(--color-text-tertiary))]">
            💡 تا زمانی که جداول ساخته نشوند، سیستم از localStorage استفاده می‌کند.
          </p>
        </div>
      </div>
    </div>
  );
}
