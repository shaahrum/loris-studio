import React, { useState } from 'react';
import { Database, RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function StorageDebug() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const checkBackendHealth = async () => {
    setLoading(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/health`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );
      
      const data = await response.json();
      setResult({ type: 'health', success: response.ok, data });
    } catch (error: any) {
      setResult({ type: 'health', success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const listBuckets = async () => {
    setLoading(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/list-buckets`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );
      
      const data = await response.json();
      setResult({ type: 'list', success: response.ok, data });
    } catch (error: any) {
      setResult({ type: 'list', success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const initStorage = async () => {
    setLoading(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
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
      
      const data = await response.json();
      setResult({ type: 'init', success: response.ok, data });
    } catch (error: any) {
      setResult({ type: 'init', success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testDirectUpload = async () => {
    setLoading(true);
    try {
      // ساخت یک فایل test
      const testContent = 'This is a test file from Loris Studio OS';
      const blob = new Blob([testContent], { type: 'text/plain' });
      const file = new File([blob], 'test.txt', { type: 'text/plain' });

      const fileName = `test/${Date.now()}-test.txt`;
      const { data, error } = await supabase.storage
        .from('project-files')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        setResult({ type: 'upload-direct', success: false, error: error.message });
      } else {
        const { data: urlData } = supabase.storage
          .from('project-files')
          .getPublicUrl(fileName);
        
        setResult({ 
          type: 'upload-direct', 
          success: true, 
          data: { 
            path: data.path, 
            url: urlData.publicUrl 
          } 
        });
      }
    } catch (error: any) {
      setResult({ type: 'upload-direct', success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testBackendUpload = async () => {
    setLoading(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
      // ساخت یک فایل test
      const testContent = 'This is a test file via Backend from Loris Studio OS';
      const blob = new Blob([testContent], { type: 'text/plain' });
      const file = new File([blob], 'test-backend.txt', { type: 'text/plain' });

      // ساخت FormData
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', 'test-project');

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/upload-file`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: formData,
        }
      );

      const data = await response.json();
      
      setResult({ 
        type: 'upload-backend', 
        success: response.ok, 
        data: response.ok ? data : null,
        error: response.ok ? null : (data.error || data.details)
      });
    } catch (error: any) {
      setResult({ type: 'upload-backend', success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <details className="bg-[hsl(var(--color-bg-secondary))] border border-[hsl(var(--color-border))] rounded-lg shadow-xl">
        <summary className="px-4 py-2 cursor-pointer hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg flex items-center gap-2">
          <Database className="w-4 h-4 text-[hsl(var(--color-primary))]" />
          <span className="text-sm">Storage Debug</span>
        </summary>
        
        <div className="p-4 space-y-3 min-w-[300px] max-w-[500px]">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={checkBackendHealth}
              disabled={loading}
              className="btn-outline text-xs px-3 py-1 flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              Health Check
            </button>
            
            <button
              onClick={listBuckets}
              disabled={loading}
              className="btn-outline text-xs px-3 py-1"
            >
              List Buckets
            </button>
            
            <button
              onClick={initStorage}
              disabled={loading}
              className="btn-outline text-xs px-3 py-1"
            >
              Init Storage
            </button>
            
            <button
              onClick={testDirectUpload}
              disabled={loading}
              className="btn-outline text-xs px-3 py-1"
            >
              Test Direct
            </button>
            
            <button
              onClick={testBackendUpload}
              disabled={loading}
              className="btn-primary text-xs px-3 py-1"
            >
              Test Backend ⭐
            </button>
          </div>

          {result && (
            <div className="mt-3 p-3 bg-[hsl(var(--color-bg-tertiary))] rounded border border-[hsl(var(--color-border))]">
              <div className="flex items-center gap-2 mb-2">
                {result.success ? (
                  <CheckCircle className="w-4 h-4 text-green-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400" />
                )}
                <span className="text-sm font-medium">
                  {result.type.toUpperCase()} {result.success ? 'موفق' : 'ناموفق'}
                </span>
              </div>
              
              <div className="text-xs space-y-1 max-h-[200px] overflow-auto">
                {result.error && (
                  <div className="text-red-400">
                    <AlertCircle className="w-3 h-3 inline mr-1" />
                    {result.error}
                  </div>
                )}
                
                {result.data && (
                  <pre className="text-[hsl(var(--color-text-secondary))] whitespace-pre-wrap">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          )}

          <div className="text-xs text-[hsl(var(--color-text-secondary))] pt-2 border-t border-[hsl(var(--color-border))]">
            💡 این ابزار برای debug کردن مشکلات Storage است
          </div>
        </div>
      </details>
    </div>
  );
}
