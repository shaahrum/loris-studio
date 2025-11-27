import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-7bc9c930/health", (c) => {
  return c.json({ status: "ok" });
});

// Debug endpoint to list buckets
app.get("/make-server-7bc9c930/list-buckets", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      console.error('❌ Error listing buckets:', error);
      return c.json({ error: error.message, buckets: [] }, 500);
    }

    console.log('📊 Available buckets:', buckets?.map(b => b.name).join(', '));
    
    return c.json({ 
      success: true,
      buckets: buckets?.map(b => ({ name: b.name, public: b.public })) || [],
      count: buckets?.length || 0
    });
  } catch (error: any) {
    console.error('💥 Error in list-buckets:', error);
    return c.json({ error: error.message, buckets: [] }, 500);
  }
});

// Initialize storage bucket (called on app startup or manually)
app.post("/make-server-7bc9c930/init-storage", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const bucketName = 'project-files';

    console.log(`🔍 Checking if bucket "${bucketName}" exists...`);

    // بررسی وجود bucket
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('❌ Error listing buckets:', listError);
      // ✨ حتی اگر لیست نشد، فرض می‌کنیم bucket وجود دارد
      return c.json({ 
        success: true,
        message: 'Cannot list buckets, assuming bucket exists',
        bucket: bucketName,
        assumed: true,
        warning: listError.message
      });
    }

    console.log(`📊 Found ${buckets?.length || 0} buckets:`, buckets?.map(b => b.name).join(', '));

    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);

    if (bucketExists) {
      console.log(`✅ Bucket "${bucketName}" already exists and is ready`);
      return c.json({ 
        success: true, 
        message: 'Bucket already exists and is ready',
        bucket: bucketName,
        alreadyExists: true,
        ready: true
      });
    }

    console.log(`🔨 Bucket not found. Creating new bucket "${bucketName}"...`);

    // ساخت bucket جدید با public access
    const { data, error: createError } = await supabase.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 52428800, // 50MB
      allowedMimeTypes: undefined, // همه فرمت‌ها
    });

    if (createError) {
      console.error('❌ Error creating bucket:', createError);
      
      // ✨ اگر bucket قبلاً وجود داشته (race condition)، مشکلی نیست
      if (createError.message?.includes('already exists')) {
        console.log('ℹ️ Bucket was created by another process, this is OK');
        return c.json({ 
          success: true,
          message: 'Bucket already exists (created by another process)',
          bucket: bucketName,
          alreadyExists: true,
          ready: true
        });
      }
      
      return c.json({ 
        error: 'Failed to create bucket', 
        details: createError.message,
        message: createError.message
      }, 500);
    }

    console.log(`✅ Bucket "${bucketName}" created successfully`);

    // ✨ صبر کن تا bucket در سیستم propagate بشه
    console.log('⏳ Waiting for bucket propagation (2 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // بررسی مجدد برای اطمینان
    const { data: verifyBuckets } = await supabase.storage.listBuckets();
    const isNowAvailable = verifyBuckets?.some(bucket => bucket.name === bucketName);

    console.log(`🔍 Verification: Bucket is ${isNowAvailable ? 'AVAILABLE ✅' : 'NOT YET VISIBLE ⚠️'}`);

    return c.json({ 
      success: true, 
      message: isNowAvailable ? 'Bucket created and verified' : 'Bucket created (may need more time)',
      bucket: bucketName,
      verified: isNowAvailable,
      ready: true, // ✨ همیشه true بر می‌گردانیم
      data 
    });

  } catch (error: any) {
    console.error('💥 Error in init-storage:', error);
    return c.json({ 
      error: 'Internal server error', 
      details: error.message 
    }, 500);
  }
});

// Upload file endpoint (با Service Role Key برای حل مشکل RLS)
app.post("/make-server-7bc9c930/upload-file", async (c) => {
  try {
    console.log('📤 File upload request received');
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const bucketName = 'project-files';

    // دریافت فرم دیتا
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const projectId = formData.get('projectId') as string;

    if (!file) {
      console.error('❌ No file provided in request');
      return c.json({ error: 'No file provided' }, 400);
    }

    if (!projectId) {
      console.error('❌ No projectId provided in request');
      return c.json({ error: 'No projectId provided' }, 400);
    }

    console.log(`📁 Uploading file: ${file.name} (${file.size} bytes) for project: ${projectId}`);

    // ✨ اطمینان از وجود bucket
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);

    if (!bucketExists) {
      console.log('⚠️ Bucket not found, creating...');
      const { error: createError } = await supabase.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: 52428800, // 50MB
      });

      if (createError && !createError.message?.includes('already exists')) {
        console.error('❌ Failed to create bucket:', createError);
        return c.json({ 
          error: 'Failed to create storage bucket', 
          details: createError.message 
        }, 500);
      }

      // صبر برای propagation
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // تبدیل File به ArrayBuffer برای آپلود
    const fileBuffer = await file.arrayBuffer();
    const fileName = `${projectId}/${Date.now()}-${file.name}`;

    console.log(`⬆️ Uploading to path: ${fileName}`);

    // آپلود فایل با Service Role Key (بدون مشکل RLS)
    const { data, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('❌ Upload failed:', uploadError);
      return c.json({ 
        error: 'Failed to upload file', 
        details: uploadError.message 
      }, 500);
    }

    console.log('✅ File uploaded successfully:', data.path);

    // دریافت URL عمومی
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    console.log('🔗 Public URL generated:', urlData.publicUrl);

    return c.json({ 
      success: true,
      url: urlData.publicUrl,
      path: data.path,
      fileName: file.name,
      size: file.size
    });

  } catch (error: any) {
    console.error('💥 Error in upload-file endpoint:', error);
    return c.json({ 
      error: 'Internal server error during file upload', 
      details: error.message 
    }, 500);
  }
});

// ==================== FILES ENDPOINTS (KV Store) ====================

// Get all files
app.get("/make-server-7bc9c930/files", async (c) => {
  try {
    console.log('📁 Fetching all files from KV Store...');
    const files = await kv.getByPrefix('file:');
    console.log(`✅ Found ${files.length} files`);
    return c.json(files);
  } catch (error: any) {
    console.error('❌ Error fetching files:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Create new file
app.post("/make-server-7bc9c930/files", async (c) => {
  try {
    const file = await c.req.json();
    console.log('📁 Creating new file:', file.id);
    
    const key = `file:${file.id}`;
    await kv.set(key, file);
    
    console.log('✅ File metadata saved to KV Store');
    return c.json(file);
  } catch (error: any) {
    console.error('❌ Error creating file:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Update file
app.put("/make-server-7bc9c930/files/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();
    console.log('📁 Updating file:', id);
    
    const key = `file:${id}`;
    const existing = await kv.get(key);
    
    if (!existing) {
      return c.json({ error: 'File not found' }, 404);
    }
    
    const updated = { ...existing, ...updates };
    await kv.set(key, updated);
    
    console.log('✅ File updated in KV Store');
    return c.json(updated);
  } catch (error: any) {
    console.error('❌ Error updating file:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete file
app.delete("/make-server-7bc9c930/files/:id", async (c) => {
  try {
    const id = c.req.param('id');
    console.log('📁 Deleting file:', id);
    
    const key = `file:${id}`;
    await kv.del(key);
    
    console.log('✅ File deleted from KV Store');
    return c.json({ success: true });
  } catch (error: any) {
    console.error('❌ Error deleting file:', error);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);