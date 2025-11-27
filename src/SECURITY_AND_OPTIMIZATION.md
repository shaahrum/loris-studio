# 🔐 امنیت و بهینه‌سازی Loris Studio OS

<div dir="rtl">

## 🛡️ امنیت

### 1. محافظت از Environment Variables

**❌ اشتباه:**
```typescript
const SUPABASE_URL = "https://abc.supabase.co"
```

**✅ درست:**
```typescript
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
```

**نکات مهم:**
- هیچ‌وقت `.env` رو commit نکن
- فایل `.env.example` بساز بدون مقادیر واقعی
- در `.gitignore` این خط رو اضافه کن:
  ```
  .env
  .env.local
  .env*.local
  ```

### 2. Supabase Security

#### Row Level Security (RLS)

همیشه RLS رو فعال کن:

```sql
-- برای جدول projects
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Policy: فقط مالک یا اعضای تیم ببینن
CREATE POLICY "Users can view their team projects"
ON projects FOR SELECT
USING (
  auth.uid() IN (
    SELECT user_id FROM team_members WHERE team_id = projects.team_id
  )
);

-- Policy: فقط admin بتونه حذف کنه
CREATE POLICY "Only admins can delete"
ON projects FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM team_members 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);
```

#### API Key Security

- **انتشار ANON key مشکلی نداره** (طراحی شده برای این)
- **هیچ‌وقت SERVICE_ROLE key رو توی frontend استفاده نکن**
- در Supabase Dashboard > Settings > API:
  - JWT Secret رو هیچ‌وقت share نکن
  - Service Role Key فقط در Backend

#### Allowed URLs

Settings > Authentication > URL Configuration:

```
Site URL: https://yourdomain.com
Redirect URLs:
  https://yourdomain.com/*
  https://app.yourdomain.com/*
  http://localhost:3000/* (فقط برای development)
```

### 3. Frontend Security Best Practices

#### Sanitize User Input

```typescript
// ❌ خطرناک
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ امن
<div>{userInput}</div>
```

#### Validate Data

```typescript
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidPhone = (phone: string) => {
  return /^09\d{9}$/.test(phone);
};
```

#### Rate Limiting

در Supabase Auth Settings:
- Enable rate limiting
- Max requests: 100/hour per IP

### 4. HTTPS و SSL

**Vercel/Netlify:** به صورت خودکار SSL فعال میشه

**cPanel:**
```
1. cPanel > SSL/TLS Status
2. Run AutoSSL
3. یا Let's Encrypt manual
```

**تست SSL:**
```bash
# در browser باز کن
https://www.ssllabs.com/ssltest/analyze.html?d=yourdomain.com
```

---

## ⚡ بهینه‌سازی Performance

### 1. Code Splitting

```typescript
// بجای import معمولی
import Dashboard from './components/Dashboard';

// از lazy import استفاده کن
const Dashboard = lazy(() => import('./components/Dashboard'));

// در component:
<Suspense fallback={<Loading />}>
  <Dashboard />
</Suspense>
```

### 2. Image Optimization

```typescript
// ❌ بد
<img src="/large-image.jpg" />

// ✅ بهینه
<img 
  src="/large-image.jpg"
  loading="lazy"
  width="800"
  height="600"
  alt="توضیحات"
/>
```

**استفاده از WebP:**
```html
<picture>
  <source srcset="/image.webp" type="image/webp">
  <img src="/image.jpg" alt="fallback">
</picture>
```

### 3. Bundle Size Optimization

**تحلیل Bundle:**
```bash
npm install -D vite-plugin-bundle-analyzer
```

**vite.config.ts:**
```typescript
import { visualizer } from 'vite-plugin-bundle-analyzer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({ open: true })
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['lucide-react', 'recharts'],
        }
      }
    }
  }
});
```

### 4. Caching Strategy

**Vite Build Headers (Vercel):**

ایجاد `vercel.json`:
```json
{
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/(.*).html",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        }
      ]
    }
  ]
}
```

### 5. Database Optimization

#### Indexes

```sql
-- برای جداول پر استفاده
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_assignee ON tasks(assignee);
```

#### Query Optimization

```typescript
// ❌ کند - N+1 Problem
const projects = await db.projects.getAll();
for (const project of projects) {
  const tasks = await db.tasks.getByProject(project.id);
}

// ✅ سریع - Join
const { data } = await supabase
  .from('projects')
  .select(`
    *,
    tasks (*)
  `);
```

#### Connection Pooling

Supabase به صورت خودکار connection pooling داره، ولی:
- برای query های سنگین از `supabase-js` client استفاده کن
- برای bulk operations از Transaction استفاده کن

### 6. Frontend Performance

#### مقایسه بهینه در React

```typescript
// ❌ کند
const filteredProjects = projects.filter(p => p.status === 'active');

// ✅ سریع
const filteredProjects = useMemo(
  () => projects.filter(p => p.status === 'active'),
  [projects]
);
```

#### Event Handlers

```typescript
// ❌ render مجدد غیرضروری
<button onClick={() => handleClick(id)}>

// ✅ بهینه
const handleClickMemo = useCallback(() => handleClick(id), [id]);
<button onClick={handleClickMemo}>
```

### 7. LocalStorage Optimization

```typescript
// محدود کردن سایز localStorage
const MAX_STORAGE_SIZE = 5 * 1024 * 1024; // 5MB

function setItemSafe(key: string, value: any) {
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length > MAX_STORAGE_SIZE) {
      console.warn('Item too large for localStorage');
      // ذخیره در IndexedDB یا Supabase Storage
      return false;
    }
    localStorage.setItem(key, serialized);
    return true;
  } catch (e) {
    console.error('Storage error:', e);
    return false;
  }
}
```

### 8. Compression

**Vercel/Netlify:** به صورت خودکار Gzip/Brotli فعال هست

**cPanel (.htaccess):**
```apache
# Enable Gzip
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>

# Enable Brotli
<IfModule mod_brotli.c>
  AddOutputFilterByType BROTLI_COMPRESS text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>
```

---

## 📊 Monitoring و Analytics

### 1. Vercel Analytics

```bash
npm install @vercel/analytics
```

```typescript
import { Analytics } from '@vercel/analytics/react';

function App() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  );
}
```

### 2. Error Tracking (Sentry)

```bash
npm install @sentry/react
```

```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

### 3. Performance Monitoring

```typescript
// Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

### 4. Supabase Logs

در Dashboard > Logs:
- SQL Queries
- API Calls
- Auth Events
- Storage Access

---

## 🧪 Testing

### Lighthouse Score

```bash
# نصب CLI
npm install -g @lhci/cli

# اجرا
lhci autorun --config=./lighthouserc.json
```

**lighthouserc.json:**
```json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000"],
      "numberOfRuns": 3
    },
    "assert": {
      "preset": "lighthouse:recommended",
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.9}],
        "categories:accessibility": ["error", {"minScore": 0.9}]
      }
    }
  }
}
```

### Load Testing

```bash
# استفاده از Apache Bench
ab -n 1000 -c 10 https://yourdomain.com/

# یا k6
k6 run loadtest.js
```

---

## 🚨 Backup Strategy

### 1. Supabase Backup

در Dashboard > Settings > Database:
- Enable daily automatic backups
- Download manual backup:
  ```bash
  pg_dump -h db.xxx.supabase.co -U postgres -d postgres > backup.sql
  ```

### 2. localStorage Backup

```typescript
function backupToSupabase() {
  const backupData = {
    projects: localStorage.getItem('loris_projects'),
    team: localStorage.getItem('loris_team_members'),
    timestamp: new Date().toISOString(),
  };
  
  await supabase
    .from('backups')
    .insert({ user_id: userId, data: backupData });
}
```

### 3. Code Backup

```bash
# Tag کردن نسخه‌ها در Git
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# Backup کامل
git bundle create ../loris-backup.bundle --all
```

---

## ✅ Security Checklist

- [ ] Environment variables امن هستند
- [ ] RLS در Supabase فعال است
- [ ] SSL/HTTPS فعال است
- [ ] Allowed URLs تنظیم شده
- [ ] Rate limiting فعال است
- [ ] Input validation وجود دارد
- [ ] XSS protection فعال است
- [ ] CORS صحیح تنظیم شده
- [ ] API keys محافظت شده‌اند
- [ ] Backup strategy فعال است

## ✅ Performance Checklist

- [ ] Code splitting پیاده‌سازی شده
- [ ] Images بهینه شده‌اند
- [ ] Bundle size کوچک است (<500KB)
- [ ] Caching فعال است
- [ ] Database indexes وجود دارد
- [ ] Lazy loading فعال است
- [ ] Compression فعال است
- [ ] CDN استفاده می‌شود
- [ ] Lighthouse Score > 90
- [ ] Load time < 3s

---

**با رعایت این نکات، Loris Studio OS شما امن، سریع و قابل اعتماد خواهد بود! 🚀**

</div>
