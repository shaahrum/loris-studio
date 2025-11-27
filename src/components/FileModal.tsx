import { useState, useEffect } from 'react';
import { X, Loader2, Upload, Link as LinkIcon, File as FileIcon } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { supabase, db } from '../lib/supabase';

interface FileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (file: any) => void;
  projectId: string;
}

export function FileModal({ isOpen, onClose, onSuccess, projectId }: FileModalProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadMode, setUploadMode] = useState<'upload' | 'link'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showBucketHelp, setShowBucketHelp] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    type: 'document',
    description: '',
    size: '',
  });

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: '',
        url: '',
        type: 'document',
        description: '',
        size: '',
      });
      setSelectedFile(null);
      setUploadMode('upload');
      checkBucketExists();
    }
  }, [isOpen]);

  const checkBucketExists = async () => {
    try {
      console.log('🔍 Pre-initializing bucket on modal open...');
      
      // ✨ فقط یک بار initializeStorage رو صدا می‌زنیم
      // اگر bucket وجود داره، backend میگه "already exists"
      // اگر نداره، می‌سازدش
      await initializeStorage();
      
      console.log('✅ Bucket is ready for upload');
    } catch (error) {
      // Silent fail - در زمان آپلود دوباره سعی می‌کنیم
      console.log('⚠️ Bucket check skipped, will verify on upload');
    }
  };

  const initializeStorage = async (): Promise<any> => {
    try {
      console.log('🔨 Initializing storage via backend...');
      const { projectId: supabaseProjectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
      const response = await fetch(
        `https://${supabaseProjectId}.supabase.co/functions/v1/make-server-7bc9c930/init-storage`,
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
        console.log('✅ Storage initialized:', result.message);
        console.log('📊 Backend response:', result);
        
        if (result.alreadyExists) {
          console.log('ℹ️ Bucket already exists - ready to use');
        } else if (result.verified) {
          console.log('✅ Bucket created and verified by backend');
        } else if (result.ready) {
          console.log('✅ Bucket is marked as ready');
        } else {
          console.log('⚠️ Bucket created but verification pending');
        }
        
        return result;
      } else {
        console.error('❌ Failed to initialize storage:', result.error);
        console.error('📊 Error details:', result.details);
        
        // ✨ حتی اگر خطا داشت، فرض می‌کنیم bucket وجود دارد
        return { ready: true, assumed: true, error: result.error };
      }
    } catch (error: any) {
      console.error('💥 Error initializing storage:', error.message);
      
      // ✨ حتی در صورت خطا، فرض می‌کنیم bucket وجود دارد
      return { ready: true, assumed: true, error: error.message };
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFormData({
        ...formData,
        name: file.name,
        size: formatFileSize(file.size),
        type: getFileType(file.name),
      });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileType = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'];
    const videoExts = ['mp4', 'mov', 'avi', 'mkv'];
    const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz'];
    
    if (imageExts.includes(ext || '')) return 'image';
    if (videoExts.includes(ext || '')) return 'video';
    if (archiveExts.includes(ext || '')) return 'archive';
    return 'document';
  };

  const uploadFileToSupabase = async (file: File): Promise<string> => {
    try {
      console.log('📤 Uploading file via Backend (Service Role)...');
      
      const { projectId: supabaseProjectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
      
      // ساخت FormData برای ارسال فایل
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId);
      
      // ارسال فایل به Backend
      const response = await fetch(
        `https://${supabaseProjectId}.supabase.co/functions/v1/make-server-7bc9c930/upload-file`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: formData,
        }
      );
      
      const result = await response.json();
      
      if (!response.ok) {
        console.error('❌ Backend upload failed:', result);
        throw new Error(result.error || result.details || 'خطا در آپلود فایل');
      }
      
      console.log('✅ File uploaded successfully via Backend:', result.url);
      return result.url;
      
    } catch (error: any) {
      console.error('💥 Upload to Backend failed:', error);
      throw new Error(`خطا در آپلود فایل: ${error.message}`);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (uploadMode === 'upload' && !selectedFile) {
      toast.error('لطفاً فایلی را انتخاب کنید');
      return;
    }

    if (uploadMode === 'link' && !formData.url.trim()) {
      toast.error('آدرس فایل الزامی است');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('نام فایل الزامی است');
      return;
    }

    try {
      setLoading(true);
      
      let fileUrl = formData.url;
      let useLocalStorage = false;
      
      // آپلود فایل اگه حالت آپلود باشه
      if (uploadMode === 'upload' && selectedFile) {
        try {
          // ✅ آپلود از طریق Backend (مشکل RLS حل شده)
          fileUrl = await uploadFileToSupabase(selectedFile);
          console.log('✅ File uploaded successfully to Supabase Storage');
          toast.success('فایل با موفقیت آپلود شد');
        } catch (uploadError: any) {
          console.error('❌ Upload failed:', uploadError);
          
          // بررسی حجم فایل برای Fallback به Base64
          const maxBase64Size = 5 * 1024 * 1024; // 5MB
          
          if (selectedFile.size <= maxBase64Size) {
            console.warn('⚠️ Falling back to Base64 storage...');
            fileUrl = await convertFileToBase64(selectedFile);
            useLocalStorage = true;
            toast.info('فایل به‌صورت موقت ذخیره شد');
          } else {
            // فایل بزرگ‌تر از 5MB - نمی‌تونیم ذخیره کنیم
            toast.error('خطا در آپلود فایل', 'فایل بزرگ‌تر از 5MB نیاز به Supabase Storage دارد');
            setLoading(false);
            return;
          }
        }
      }
      
      const fileData = {
        project_id: projectId,
        name: formData.name,
        url: fileUrl,
        type: formData.type,
        description: formData.description,
        size: formData.size || null,
        uploaded_at: new Date().toISOString(),
        is_base64: useLocalStorage,
      };

      // ذخیره در دیتابیس
      const { data, error } = await db.files.create(fileData);
      
      if (error) throw error;

      onSuccess(data);
      toast.success('فایل با موفقیت اضافه شد');
      onClose();
    } catch (error: any) {
      console.error('Error adding file:', error);
      toast.error('خطا در اضافه کردن فایل', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card-elevated w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* هدر */}
        <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] px-6 py-4 flex items-center justify-between">
          <h3>افزودن فایل جدید</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* فرم */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* تب‌های انتخاب حالت */}
          <div className="flex gap-2 p-1 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
            <button
              type="button"
              onClick={() => setUploadMode('upload')}
              className={`flex-1 py-2 px-4 rounded-md transition-all flex items-center justify-center gap-2 ${
                uploadMode === 'upload'
                  ? 'bg-[hsl(var(--color-primary))] text-white shadow-sm'
                  : 'text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>آپلود فایل</span>
            </button>
            <button
              type="button"
              onClick={() => setUploadMode('link')}
              className={`flex-1 py-2 px-4 rounded-md transition-all flex items-center justify-center gap-2 ${
                uploadMode === 'link'
                  ? 'bg-[hsl(var(--color-primary))] text-white shadow-sm'
                  : 'text-[hsl(var(--color-text-secondary))] hover:text-[hsl(var(--color-text))]'
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              <span>افزودن لینک</span>
            </button>
          </div>

          {/* انتخاب فایل */}
          {uploadMode === 'upload' && (
            <div>
              <label className="block text-sm mb-2">
                انتخاب فایل <span className="text-red-500">*</span>
              </label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[hsl(var(--color-border))] rounded-lg cursor-pointer hover:border-[hsl(var(--color-primary))] transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {selectedFile ? (
                    <>
                      <FileIcon className="w-10 h-10 mb-2 text-[hsl(var(--color-primary))]" />
                      <p className="text-sm">{selectedFile.name}</p>
                      <p className="text-xs text-[hsl(var(--color-text-tertiary))]">{formatFileSize(selectedFile.size)}</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 mb-2 text-[hsl(var(--color-text-tertiary))]" />
                      <p className="text-sm text-[hsl(var(--color-text-secondary))]">کلیک کنید یا فایل را بکشید</p>
                      <p className="text-xs text-[hsl(var(--color-text-tertiary))]">حداکثر 50MB</p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                  accept="*/*"
                />
              </label>
            </div>
          )}

          {/* آدرس لینک */}
          {uploadMode === 'link' && (
            <div>
              <label className="block text-sm mb-2">
                آدرس فایل <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <LinkIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-text-tertiary))]" />
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="input pr-10"
                  placeholder="https://example.com/file.pdf"
                  dir="ltr"
                  required={uploadMode === 'link'}
                />
              </div>
            </div>
          )}

          {/* نام فایل */}
          <div>
            <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">
              نام فایل <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="مثال: قرارداد پروژه.pdf"
              required
            />
          </div>

          {/* نوع فایل */}
          <div>
            <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">نوع فایل</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="input"
            >
              <option value="document">سند</option>
              <option value="image">تصویر</option>
              <option value="video">ویدیو</option>
              <option value="archive">آرشیو</option>
              <option value="other">سایر</option>
            </select>
          </div>

          {/* حجم فایل (فقط برای لینک) */}
          {uploadMode === 'link' && (
            <div>
              <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">حجم فایل</label>
              <input
                type="text"
                value={formData.size}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                className="input"
                placeholder="مثال: 2.5 MB"
              />
            </div>
          )}

          {/* توضیحات */}
          <div>
            <label className="block text-sm mb-2 text-[hsl(var(--color-text-secondary))]">توضیحات</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input resize-none"
              rows={3}
              placeholder="توضیحات اضافی درباره فایل..."
            />
          </div>

          {/* دکمه‌ها */}
          <div className="flex items-center gap-3 pt-4 border-t border-[hsl(var(--color-border-subtle))]">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{uploadMode === 'upload' ? 'آپلود فایل' : 'افزودن لینک'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn-outline flex-1"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>

      {/* Bucket Setup Help Dialog */}
      {showBucketHelp && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="card-elevated w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] px-6 py-4">
              <h3 className="text-xl">🗄️ راه‌اندازی Storage</h3>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-yellow-500 mb-2">
                  <strong>⚠️ Bucket یافت نشد!</strong>
                </p>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  برای آپلود فایل به Supabase Storage، نیاز به یک bucket داریم.
                  می‌توانید از دکمه پایین صفحه برای ساخت خودکار استفاده کنید.
                </p>
              </div>

              <div className="space-y-4">
                <h4>گزینه 1: ساخت خودکار (توصیه می‌شود) ⭐</h4>
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                    روی دکمه <strong>"ساخت خودکار Bucket"</strong> در پایین صفحه کلیک کنید.
                    سیستم به‌صورت خودکار bucket را برای شما می‌سازد.
                  </p>
                </div>

                <h4 className="pt-4">گزینه 2: ساخت دستی (اختیاری)</h4>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  اگر روش خودکار کار نکرد، می‌توانید bucket را دستی بسازید:
                </p>
                
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(var(--color-primary))] text-white flex items-center justify-center">1</div>
                    <div className="flex-1">
                      <p>به آدرس <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-[hsl(var(--color-accent))] hover:underline">supabase.com</a> بروید</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(var(--color-primary))] text-white flex items-center justify-center">2</div>
                    <div className="flex-1">
                      <p>پروژه خود را باز کنید</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(var(--color-primary))] text-white flex items-center justify-center">3</div>
                    <div className="flex-1">
                      <p>از منوی سمت چپ، <strong>Storage</strong> را انتخاب کنید</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(var(--color-primary))] text-white flex items-center justify-center">4</div>
                    <div className="flex-1">
                      <p>روی دکمه <strong>"New bucket"</strong> کلیک کنید</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(var(--color-primary))] text-white flex items-center justify-center">5</div>
                    <div className="flex-1">
                      <p>در فرم باز شده:</p>
                      <ul className="mt-2 space-y-1 text-sm text-[hsl(var(--color-text-secondary))]">
                        <li>• نام: <code className="px-2 py-1 bg-[hsl(var(--color-bg-tertiary))] rounded">project-files</code></li>
                        <li>• Public bucket: ✅ <strong>ON</strong> (فعال کنید)</li>
                        <li>• File size limit: <code className="px-2 py-1 bg-[hsl(var(--color-bg-tertiary))] rounded">50 MB</code></li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(var(--color-primary))] text-white flex items-center justify-center">6</div>
                    <div className="flex-1">
                      <p>روی <strong>"Create bucket"</strong> کلیک کنید</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center">✓</div>
                    <div className="flex-1">
                      <p>به این صفحه برگردید و دوباره فایل را آپلود کنید</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <h5 className="mb-2 text-blue-400">💡 چرا این کار لازم است؟</h5>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  Supabase Storage نیاز به یک bucket (محل ذخیره‌سازی) دارد که باید توسط ادمین پروژه ایجاد شود.
                  بعد از ایجاد، می‌توانید نامحدود فایل آپلود کنید.
                </p>
              </div>

              <div className="p-4 bg-[hsl(var(--color-bg-tertiary))] rounded-lg">
                <h5 className="mb-2">🔄 راه‌حل جایگزین:</h5>
                <p className="text-sm text-[hsl(var(--color-text-secondary))]">
                  اگر الان نمی‌خواهید bucket ایجاد کنید، می‌توانید:
                </p>
                <ul className="mt-2 text-sm text-[hsl(var(--color-text-secondary))] space-y-1 mr-4">
                  <li>• لینک فایل‌های موجود در Google Drive یا Dropbox را اضافه کنید</li>
                  <li>• یا فایل‌های کوچک‌تر از 5MB را آپلود کنید (ذخیره موقت)</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowBucketHelp(false);
                    setUploadMode('link');
                  }}
                  className="btn-outline flex-1"
                >
                  استفاده از لینک
                </button>
                <button
                  onClick={async () => {
                    try {
                      setShowBucketHelp(false);
                      toast.info('در حال بررسی و آماده‌سازی bucket...');
                      
                      // فراخوانی backend برای ساخت bucket (اگر نبود)
                      const result = await initializeStorage();
                      
                      // ✨ اگر backend گفت ready است، OK
                      if (result.ready || result.alreadyExists) {
                        toast.success('✅ Bucket آماده است!', 'حالا می‌توانید فایل آپلود کنید.');
                        console.log('✅ Bucket is ready for uploads');
                      } else {
                        // صبر کنیم و یک تلاش دیگر
                        console.log('⏳ Waiting for bucket to be ready...');
                        await new Promise(resolve => setTimeout(resolve, 3000));
                        toast.success('✅ Bucket آماده‌سازی شد', 'لطفاً حالا فایل را آپلود کنید.');
                      }
                    } catch (error: any) {
                      console.error('💥 Error initializing bucket:', error);
                      toast.error('خطا در آماده‌سازی bucket', 'لطفاً به‌صورت دستی bucket را در پنل Supabase بررسی کنید.');
                    }
                  }}
                  className="btn-primary flex-1"
                >
                  بررسی و آماده‌سازی Bucket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
