import { supabase } from './supabase';

/**
 * 🪣 مدیریت Storage Bucket برای قراردادها
 * این فانکشن به صورت خودکار bucket مورد نیاز رو ایجاد می‌کنه
 */
export async function ensureContractsBucket() {
  try {
    const bucketName = 'loris-contracts';
    
    // بررسی وجود bucket
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('Error listing buckets:', listError);
      return false;
    }
    
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      // ایجاد bucket جدید (public برای دسترسی آسان‌تر)
      const { error: createError } = await supabase.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: 10485760, // 10MB
        allowedMimeTypes: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
      });
      
      if (createError) {
        console.error('Error creating bucket:', createError);
        return false;
      }
      
      console.log('✅ Contracts bucket created successfully');
    }
    
    return true;
  } catch (error) {
    console.error('Error ensuring contracts bucket:', error);
    return false;
  }
}

/**
 * حذف فایل از Storage
 */
export async function deleteContractFile(fileUrl: string) {
  try {
    // استخراج path از URL
    const urlParts = fileUrl.split('/');
    const pathIndex = urlParts.findIndex(part => part === 'loris-contracts');
    
    if (pathIndex === -1) {
      console.error('Invalid file URL');
      return false;
    }
    
    const filePath = urlParts.slice(pathIndex + 1).join('/');
    
    const { error } = await supabase.storage
      .from('loris-contracts')
      .remove([filePath]);
    
    if (error) {
      console.error('Error deleting file:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting contract file:', error);
    return false;
  }
}
