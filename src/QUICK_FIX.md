# ⚡ رفع سریع خطا

## ❌ خطا:
```
Cannot read properties of undefined (reading 'VITE_SUPABASE_URL')
```

## ✅ راه حل (2 دقیقه):

### 1. برو Supabase Dashboard:
https://supabase.com/dashboard

### 2. Settings → API

### 3. کپی کن:
- Project URL
- anon public key

### 4. باز کن فایل `.env` و پر کن:
```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 5. Refresh صفحه (F5)

## ✅ حله!

---

راهنمای کامل: `HOW_TO_GET_SUPABASE_KEYS.md`
