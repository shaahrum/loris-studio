# 📦 راهنمای Export و آماده‌سازی پروژه

## روش 1: Export دستی فایل‌ها

### فایل‌هایی که باید کپی کنی:

```
loris-studio-os/
├── public/
│   └── (اگه عکس یا فایلی داری)
├── src/
│   ├── components/
│   │   ├── *.tsx (همه کامپوننت‌ها)
│   │   ├── ui/
│   │   │   └── *.tsx
│   │   └── figma/
│   │       └── ImageWithFallback.tsx
│   ├── contexts/
│   │   ├── ToastContext.tsx
│   │   └── ConfirmContext.tsx
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── storage.ts
│   │   ├── defaultUsers.ts
│   │   └── errorHandler.ts
│   ├── utils/
│   │   ├── date.ts
│   │   ├── jalaali.ts
│   │   └── supabase/
│   │       └── info.tsx
│   ├── types/
│   │   └── index.ts
│   ├── styles/
│   │   └── globals.css
│   ├── App.tsx
│   └── main.tsx
├── .env
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## روش 2: ساخت پروژه با دستورات سری��

### گام 1: ساخت پروژه پایه

```bash
# ساخت پروژه Vite
npm create vite@latest loris-studio-os -- --template react-ts
cd loris-studio-os

# نصب وابستگی‌های اصلی
npm install

# نصب کتابخانه‌های مورد نیاز
npm install @supabase/supabase-js lucide-react recharts react-slick sonner@2.0.3 date-fns-jalali

# نصب Tailwind CSS v4
npm install -D tailwindcss@next @tailwindcss/postcss@next
```

### گام 2: تنظیم فایل‌های پیکربندی

**ایجاد `vite.config.ts`:**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
```

**ایجاد `tsconfig.json`:**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**ایجاد `.gitignore`:**

```
# Dependencies
node_modules
.pnp
.pnp.js

# Testing
coverage

# Production
build
dist

# Misc
.DS_Store
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDE
.vscode
.idea
*.swp
*.swo
*~
```

**ایجاد `.env.example`:**

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### گام 3: ساختار پوشه‌ها

```bash
mkdir -p src/components/ui
mkdir -p src/components/figma
mkdir -p src/contexts
mkdir -p src/lib
mkdir -p src/utils/supabase
mkdir -p src/types
mkdir -p src/styles
```

### گام 4: کپی فایل‌ها از Figma Make

حالا فایل‌های زیر رو از پروژه Figma Make کپی کن:

1. **همه فایل‌های `/components/*.tsx`** → `src/components/`
2. **همه فایل‌های `/components/ui/*.tsx`** → `src/components/ui/`
3. **فایل `/components/figma/ImageWithFallback.tsx`** → `src/components/figma/`
4. **همه فایل‌های `/contexts/*.tsx`** → `src/contexts/`
5. **همه فایل‌های `/lib/*.ts`** → `src/lib/`
6. **همه فایل‌های `/utils/*.ts`** → `src/utils/`
7. **فایل `/utils/supabase/info.tsx`** → `src/utils/supabase/`
8. **فایل `/types/index.ts`** → `src/types/`
9. **فایل `/styles/globals.css`** → `src/styles/`
10. **فایل `/App.tsx`** → `src/`

### گام 5: ایجاد فایل‌های باقیمانده

**ایجاد `src/main.tsx`:**

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

**ایجاد `index.html` در ریشه:**

```html
<!DOCTYPE html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Loris Studio OS - مدیریت یکپارچه استودیو</title>
    <meta name="description" content="سیستم مدیریت جامع پروژه، CRM، مالی و منابع انسانی" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**ایجاد `package.json` کامل:**

```json
{
  "name": "loris-studio-os",
  "private": true,
  "version": "1.0.0",
  "description": "سیستم مدیریت یکپارچه لوریس استودیو",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "date-fns-jalali": "^3.6.0-0",
    "lucide-react": "^0.294.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-slick": "^0.29.0",
    "recharts": "^2.10.3",
    "slick-carousel": "^1.8.1",
    "sonner": "2.0.3"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@types/react-slick": "^0.23.13",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^4.0.0-alpha.15",
    "typescript": "^5.2.2",
    "vite": "^5.0.8"
  }
}
```

### گام 6: به‌روزرسانی imports

**ویرایش `src/utils/supabase/info.tsx`:**

```typescript
// قبلی: برای Figma Make
// export const projectId = 'your-project-id';
// export const publicAnonKey = 'your-key';

// جدید: برای Vite
export const projectId = import.meta.env.VITE_SUPABASE_URL?.split('//')[1]?.split('.')[0] || '';
export const publicAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
```

### گام 7: تست و اجرا

```bash
# کپی کردن فایل .env
cp .env.example .env
# حالا .env رو ویرایش کن و اطلاعات Supabase خودت رو وارد کن

# اجرای پروژه
npm run dev

# Build برای production
npm run build

# پیش‌نمایش build
npm run preview
```

---

## روش 3: استفاده از اسکریپت خودکار

**ایجاد `export-project.sh` (برای macOS/Linux):**

```bash
#!/bin/bash

echo "🚀 شروع export پروژه Loris Studio OS..."

# ساخت پوشه مقصد
mkdir -p loris-studio-os/src/{components,contexts,lib,utils,types,styles}
mkdir -p loris-studio-os/src/components/{ui,figma}
mkdir -p loris-studio-os/src/utils/supabase

# کپی فایل‌ها
echo "📦 در حال کپی فایل‌ها..."
cp -r components/*.tsx loris-studio-os/src/components/
cp -r components/ui/*.tsx loris-studio-os/src/components/ui/
cp components/figma/ImageWithFallback.tsx loris-studio-os/src/components/figma/
cp -r contexts/*.tsx loris-studio-os/src/contexts/
cp -r lib/*.ts loris-studio-os/src/lib/
cp -r utils/*.ts loris-studio-os/src/utils/
cp utils/supabase/info.tsx loris-studio-os/src/utils/supabase/
cp types/index.ts loris-studio-os/src/types/
cp styles/globals.css loris-studio-os/src/styles/
cp App.tsx loris-studio-os/src/

echo "✅ Export کامل شد!"
echo "📁 فایل‌ها در پوشه loris-studio-os آماده هستند"
echo ""
echo "مراحل بعدی:"
echo "1. cd loris-studio-os"
echo "2. npm install"
echo "3. فایل .env رو تنظیم کن"
echo "4. npm run dev"
```

**برای Windows، `export-project.bat`:**

```batch
@echo off
echo 🚀 شروع export پروژه Loris Studio OS...

mkdir loris-studio-os\src\components
mkdir loris-studio-os\src\components\ui
mkdir loris-studio-os\src\components\figma
mkdir loris-studio-os\src\contexts
mkdir loris-studio-os\src\lib
mkdir loris-studio-os\src\utils
mkdir loris-studio-os\src\utils\supabase
mkdir loris-studio-os\src\types
mkdir loris-studio-os\src\styles

echo 📦 در حال کپی فایل‌ها...
xcopy /E /I components\*.tsx loris-studio-os\src\components\
xcopy /E /I components\ui\*.tsx loris-studio-os\src\components\ui\
copy components\figma\ImageWithFallback.tsx loris-studio-os\src\components\figma\
xcopy /E /I contexts\*.tsx loris-studio-os\src\contexts\
xcopy /E /I lib\*.ts loris-studio-os\src\lib\
xcopy /E /I utils\*.ts loris-studio-os\src\utils\
copy utils\supabase\info.tsx loris-studio-os\src\utils\supabase\
copy types\index.ts loris-studio-os\src\types\
copy styles\globals.css loris-studio-os\src\styles\
copy App.tsx loris-studio-os\src\

echo ✅ Export کامل شد!
pause
```

---

## 📋 چک‌لیست Export

- [ ] همه فایل‌های component کپی شدند
- [ ] فایل‌های context کپی شدند  
- [ ] فایل‌های lib کپی شدند
- [ ] فایل‌های utils کپی شدند
- [ ] فایل globals.css کپی شد
- [ ] فایل App.tsx کپی شد
- [ ] package.json ساخته شد
- [ ] vite.config.ts ساخته شد
- [ ] index.html ساخته شد
- [ ] main.tsx ساخته شد
- [ ] .env تنظیم شد
- [ ] imports به‌روزرسانی شدند
- [ ] پروژه build میشه بدون خطا
- [ ] پروژه اجرا میشه بدون مشکل

---

## 🎯 مرحله بعد

بعد از export موفق، به فایل `DEPLOYMENT_GUIDE.md` مراجعه کن برای deploy کردن پروژه.

موفق باشی! 💪
