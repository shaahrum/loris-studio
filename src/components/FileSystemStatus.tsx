import { useState } from 'react';
import { CheckCircle, XCircle, RefreshCw, Upload, Database } from 'lucide-react';

export function FileSystemStatus() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const runTests = async () => {
    setTesting(true);
    const testResults: any = {
      backend: { status: 'unknown', message: '' },
      storage: { status: 'unknown', message: '' },
      upload: { status: 'unknown', message: '' },
      kv: { status: 'unknown', message: '' },
    };

    try {
      // تست 1: بررسی Backend
      const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
      const healthResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/health`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );
      
      if (healthResponse.ok) {
        testResults.backend = { status: 'success', message: 'Backend فعال است' };
      } else {
        testResults.backend = { status: 'error', message: 'Backend در دسترس نیست' };
      }

      // تست 2: بررسی Storage Bucket
      const bucketsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/list-buckets`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );
      
      if (bucketsResponse.ok) {
        const bucketsData = await bucketsResponse.json();
        const hasProjectFiles = bucketsData.buckets?.some((b: any) => b.name === 'project-files');
        
        if (hasProjectFiles) {
          testResults.storage = { status: 'success', message: 'Bucket آماده است' };
        } else {
          testResults.storage = { status: 'warning', message: 'Bucket وجود ندارد' };
        }
      } else {
        testResults.storage = { status: 'error', message: 'خطا در بررسی Storage' };
      }

      // تست 3: تست آپلود از طریق Backend
      const testFile = new File(['test content'], 'test.txt', { type: 'text/plain' });
      const formData = new FormData();
      formData.append('file', testFile);
      formData.append('projectId', 'test');

      const uploadResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/upload-file`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          body: formData,
        }
      );

      if (uploadResponse.ok) {
        testResults.upload = { status: 'success', message: 'آپلود موفقیت‌آمیز بود' };
      } else {
        const error = await uploadResponse.json();
        testResults.upload = { 
          status: 'error', 
          message: `خطا: ${error.error || error.details || 'نامشخص'}` 
        };
      }

      // تست 4: بررسی KV Store
      const kvResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/files`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );

      if (kvResponse.ok) {
        const files = await kvResponse.json();
        testResults.kv = { 
          status: 'success', 
          message: `KV Store فعال است (${files.length} فایل)` 
        };
      } else {
        testResults.kv = { status: 'error', message: 'KV Store در دسترس نیست' };
      }

    } catch (error: any) {
      console.error('Test error:', error);
      testResults.backend = { status: 'error', message: error.message };
    }

    setResults(testResults);
    setTesting(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <RefreshCw className="w-5 h-5 text-yellow-400" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Database className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[hsl(var(--color-primary))]" />
          <span>وضعیت سیستم فایل</span>
        </h3>
        <button
          onClick={runTests}
          disabled={testing}
          className="btn-outline flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${testing ? 'animate-spin' : ''}`} />
          <span>{testing ? 'در حال بررسی...' : 'اجرای تست'}</span>
        </button>
      </div>

      {results && (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(results.backend.status)}
              <div>
                <p className="text-sm font-medium">Backend Server</p>
                <p className="text-xs text-[hsl(var(--color-text-secondary))]">
                  {results.backend.message}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(results.storage.status)}
              <div>
                <p className="text-sm font-medium">Storage Bucket</p>
                <p className="text-xs text-[hsl(var(--color-text-secondary))]">
                  {results.storage.message}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(results.upload.status)}
              <div>
                <p className="text-sm font-medium">سیستم آپلود</p>
                <p className="text-xs text-[hsl(var(--color-text-secondary))]">
                  {results.upload.message}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(results.kv.status)}
              <div>
                <p className="text-sm font-medium">KV Store</p>
                <p className="text-xs text-[hsl(var(--color-text-secondary))]">
                  {results.kv.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!results && (
        <div className="text-center py-8 text-[hsl(var(--color-text-secondary))]">
          <Upload className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>برای بررسی وضعیت سیستم، روی دکمه "اجرای تست" کلیک کنید</p>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <h4 className="text-sm font-medium text-blue-400 mb-2">📋 راهنما:</h4>
        <ul className="text-xs text-[hsl(var(--color-text-secondary))] space-y-1">
          <li>• اگر همه تست‌ها موفق بودند، سیستم آماده آپلود است</li>
          <li>• اگر Storage Bucket خطا داشت، از دکمه "Init Storage" در StorageDebug استفاده کنید</li>
          <li>• در صورت خطا در Backend، مطمئن شوید سرور Supabase در دسترس است</li>
          <li>• KV Store برای ذخیره metadata فایل‌ها استفاده می‌شود</li>
        </ul>
      </div>
    </div>
  );
}
