# ⚡ راهنمای سریع Deploy در 10 دقیقه

<div dir="rtl">

## گزینه A: Deploy با Vercel (ساده‌ترین روش) ⭐

### مرحله 1: آماده‌سازی (2 دقیقه)

```bash
# ساخت پروژه
npm create vite@latest loris-studio -- --template react-ts
cd loris-studio
npm install
```

### مرحله 2: نصب پکیج‌ها (1 دقیقه)

```bash
npm install @supabase/supabase-js lucide-react recharts sonner@2.0.3 date-fns-jalali
```

### مرحله 3: کپی فایل‌ها (2 دقیقه)

از Figma Make این فایل‌ها رو کپی کن به پوشه `src/`:
- همه فایل‌های `components/`
- همه فایل‌های `contexts/`
- همه فایل‌های `lib/`
- همه فایل‌های `utils/`
- فایل `App.tsx`
- فایل `styles/globals.css`

### مرحله 4: GitHub (2 دقیقه)

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/loris-studio.git
git push -u origin main
```

### مرحله 5: Deploy (3 دقیقه)

1. برو به [vercel.com](https://vercel.com)
2. کلیک روی "New Project"
3. انتخاب ریپوزیتوری از GitHub
4. اضافه کردن Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. کلیک "Deploy"

✅ تمام! لینک سایت آماده است.

---

## گزینه B: Deploy با Netlify

### همان مراحل گزینه A، فقط:

1. برو به [netlify.com](https://netlify.com)
2. "New site from Git"
3. انتخاب ریپوزیتوری
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Deploy!

---

## گزینه C: هاست cPanel

### آماده‌سازی:

```bash
# Local build
npm run build
```

### Upload:

1. فایل‌های پوشه `dist` رو zip کن
2. در cPanel File Manager آپلود کن
3. Extract در `public_html`
4. ایجاد `.htaccess`:

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

---

## 🎯 اتصال دامین (همه روش‌ها)

### برای Vercel/Netlify:

1. Settings > Domains
2. Add custom domain
3. وارد کن: `yourdomain.com` یا `app.yourdomain.com`
4. در DNS Manager دامین:

```
Type: CNAME
Name: @ (یا app)
Value: cname.vercel-dns.com (یا Netlify)
TTL: 3600
```

### برای cPanel:

دامین به صورت خودکار به public_html متصل میشه.

---

## ⚙️ Supabase Setup (5 دقیقه)

### 1. ساخت پروژه:

- برو به [supabase.com](https://supabase.com)
- "New Project"
- انتخاب Region (Germany برای ایران بهتره)
- منتظر بمون تا آماده شه

### 2. کپی کلیدها:

Settings > API:
- Copy `Project URL`
- Copy `anon public key`

### 3. اجرای Schema:

SQL Editor > New query:

```sql
-- کپی محتوای فایل‌های .sql از پروژه
-- یا استفاده از فایل ALL_IN_ONE.sql
```

Run!

### 4. تنظیم Auth URLs:

Authentication > URL Configuration:
```
Site URL: https://yourdomain.com
Redirect URLs:
  https://yourdomain.com/*
  http://localhost:3000/*
```

---

## 🔥 One-Liner Commands

### Deploy سریع با Vercel CLI:

```bash
npm i -g vercel && vercel --prod
```

### Build و Test محلی:

```bash
npm run build && npm run preview
```

---

## ✅ چک‌لیست 10 دقیقه

- [ ] ساخت پروژه Vite (2 دقیقه)
- [ ] نصب پکیج‌ها (1 دقیقه)
- [ ] کپی فایل‌ها (2 دقیقه)
- [ ] Push به GitHub (2 دقیقه)
- [ ] Deploy (Vercel/Netlify) (3 دقیقه)
- [ ] Setup Supabase (5 دقیقه - موازی)
- [ ] اتصال دامین (2 دقیقه)

**جمع: 10-15 دقیقه!** ⚡

---

## 🆘 مشکلات رایج

### خطا: "Cannot find module"
```bash
npm install
npm run build
```

### خطا: Supabase connection
- چک کن Environment Variables در Vercel
- چک کن Allowed URLs در Supabase

### صفحه 404 بعد از refresh
- چک کن `.htaccess` (cPanel)
- چک کن Rewrites در Vercel (خودکار)

---

## 📱 تست نهایی

```bash
# Local
npm run dev
# باز کن: http://localhost:3000

# Production
# باز کن: https://yourdomain.com
```

---

## 🎉 موفقیت!

سایت شما آماده است:
- ✅ SSL فعال (خودکار)
- ✅ CDN جهانی
- ✅ Auto-deploy از GitHub
- ✅ Responsive
- ✅ سریع و بهینه

برای اطلاعات بیشتر:
- `DEPLOYMENT_GUIDE.md` - راهنمای کامل
- `EXPORT_INSTRUCTIONS.md` - جزئیات export
- `PRODUCTION_README.md` - مستندات پروژه

**به Loris Studio OS خوش آمدید!** 🚀

</div>
