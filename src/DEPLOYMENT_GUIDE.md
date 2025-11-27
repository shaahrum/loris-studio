# 🚀 راهنمای Deploy کردن Loris Studio OS

## گزینه 1: Deploy با Vercel (توصیه می‌شود) ⭐

### مرحله 1: آماده‌سازی پروژه

1. ابتدا باید کل پروژه رو از Figma Make خارج کنی و یک پروژه React/Vite درست کنی:

```bash
# ساخت پروژه Vite جدید
npm create vite@latest loris-studio-os -- --template react-ts
cd loris-studio-os
npm install
```

2. نصب وابستگی‌های مورد نیاز:

```bash
npm install @supabase/supabase-js
npm install lucide-react
npm install recharts
npm install react-slick
npm install sonner@2.0.3
npm install date-fns-jalali
npm install tailwindcss@4.0.0-alpha.15 postcss autoprefixer
```

3. تمام فایل‌های پروژه رو کپی کن:
   - همه فایل‌های `.tsx` از `/components`
   - فایل `/App.tsx`
   - فایل‌های `/lib/*.ts`
   - فایل‌های `/contexts/*.tsx`
   - فایل‌های `/utils/*.ts`
   - فایل `/styles/globals.css`
   - فایل `/types/index.ts`

4. ایجاد `package.json` کامل:

```json
{
  "name": "loris-studio-os",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "lucide-react": "^0.294.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "recharts": "^2.10.3",
    "react-slick": "^0.29.0",
    "sonner": "^2.0.3",
    "date-fns-jalali": "^3.6.0-0"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^4.0.0-alpha.15",
    "typescript": "^5.2.2",
    "vite": "^5.0.8"
  }
}
```

5. ایجاد `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
```

6. ایجاد `index.html` در ریشه پروژه:

```html
<!DOCTYPE html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Loris Studio OS</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

7. ایجاد `src/main.tsx`:

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

8. تنظیم متغیرهای محیطی - ایجاد `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

9. به‌روزرسانی `/utils/supabase/info.tsx`:

```typescript
export const projectId = import.meta.env.VITE_SUPABASE_URL?.split('//')[1]?.split('.')[0] || '';
export const publicAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
```

### مرحله 2: Push به GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/loris-studio-os.git
git push -u origin main
```

### مرحله 3: Deploy به Vercel

1. برو به [vercel.com](https://vercel.com) و با GitHub لاگین کن
2. روی "New Project" کلیک کن
3. ریپوزیتوری `loris-studio-os` رو انتخاب کن
4. در قسمت Environment Variables، این متغیرها رو اضافه کن:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. روی "Deploy" کلیک کن

### مرحله 4: اتصال دامین دلخواه

1. در داشبورد Vercel، برو به Settings > Domains
2. دامین خودت رو اضافه کن (مثلاً `loris.studio` یا `app.loris.studio`)
3. DNS Records رو طبق راهنمای Vercel تنظیم کن:
   - اگه دامین اصلی هست: یک A Record به IP که Vercel میده
   - اگه subdomain هست: یک CNAME Record به Vercel

**نمونه DNS Records:**
```
Type: CNAME
Name: app (یا @)
Value: cname.vercel-dns.com
```

---

## گزینه 2: Deploy با Netlify

### مراحل مشابه Vercel:

1. پروژه رو آماده کن (مثل بالا)
2. Push به GitHub
3. برو به [netlify.com](https://netlify.com)
4. "New site from Git" > انتخاب ریپوزیتوری
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Environment variables رو اضافه کن
7. Deploy!
8. برای دامین: Site settings > Domain management > Add custom domain

---

## گزینه 3: هاست معمولی (cPanel/DirectAdmin)

اگه یک هاست معمولی داری:

### مرحله 1: Build کردن پروژه

```bash
npm run build
```

این یک پوشه `dist` میسازه که شامل فایل‌های HTML, CSS, JS استاتیک هست.

### مرحله 2: آپلود فایل‌ها

1. وارد cPanel شو
2. برو به File Manager
3. محتویات پوشه `dist` رو به `public_html` آپلود کن
4. یک فایل `.env` در ریشه بساز با متغیرهای Supabase

### مرحله 3: تنظیم .htaccess (برای React Router)

ایجاد فایل `.htaccess` در `public_html`:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME} !-l
  RewriteRule . /index.html [L]
</IfModule>
```

---

## گزینه 4: Docker (برای هاست‌های VPS)

### Dockerfile

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Deploy:

```bash
docker build -t loris-studio-os .
docker run -d -p 80:80 \
  -e VITE_SUPABASE_URL=YOUR_URL \
  -e VITE_SUPABASE_ANON_KEY=YOUR_KEY \
  loris-studio-os
```

---

## ⚙️ تنظیمات Supabase

### اضافه کردن دامین به Allowed URLs:

1. برو به Supabase Dashboard
2. Authentication > URL Configuration
3. به قسمت "Redirect URLs" برو و دامین خودت رو اضافه کن:
   ```
   https://yourdomain.com/*
   https://app.yourdomain.com/*
   ```

### تنظیم CORS (اگه نیاز بود):

در Supabase Dashboard > Settings > API:
- Allowed Origins رو به `*` یا دامین خاص خودت تنظیم کن

---

## 🎯 چک‌لیست نهایی

- [ ] همه فایل‌های پروژه کپی شدند
- [ ] وابستگی‌ها نصب شدند
- [ ] متغیرهای محیطی تنظیم شدند
- [ ] پروژه به GitHub push شد
- [ ] Deploy انجام شد (Vercel/Netlify)
- [ ] دامین اتصال داده شد
- [ ] DNS Records تنظیم شدند
- [ ] SSL فعال شد (معمولاً خودکار)
- [ ] Supabase URLs به‌روز شدند
- [ ] تست نهایی انجام شد

---

## 🔥 نکات مهم

1. **SSL:** Vercel و Netlify به صورت خودکار SSL رایگان فراهم می‌کنن
2. **سرعت:** با استفاده از CDN، سایت در سراسر دنیا سریع لود میشه
3. **Auto Deploy:** هر push به GitHub، به صورت خودکار deploy میشه
4. **Preview:** برای هر Pull Request، یک preview URL میسازن
5. **Analytics:** هر دو سرویس analytics رایگان دارن

---

## 🆘 رفع مشکلات رایج

### مشکل: صفحه سفید ب��د از deploy
- چک کن که متغیرهای محیطی درست تنظیم شدن
- Console browser رو چک کن برای خطاها

### مشکل: 404 بعد از refresh
- `.htaccess` یا تنظیمات Vercel/Netlify رو چک کن

### مشکل: Supabase connection error
- URL و Key رو چک کن
- Allowed URLs در Supabase رو چک کن

---

**توصیه نهایی:** برای یک پروژه حرفه‌ای مثل Loris Studio OS، **Vercel** بهترین گزینه است چون:
- راحت‌ترین و سریع‌ترین
- Auto-deploy از GitHub
- SSL رایگان
- CDN جهانی
- Analytics
- Zero Configuration

موفق باشی! 🚀
