# Z Mart SCM Hub - Deployment Guide

## Prerequisites
- GitHub Account
- Vercel Account (gratis di vercel.com)
- Git installed locally

---

## Step 1: Push ke GitHub

### A. Create Repository di GitHub
1. Buka https://github.com/new
2. Nama repo: `zmart-scm-hub`
3. Description: `Z Mart Supply Chain Management Hub`
4. Pilih **Public** (agar bisa connected ke Vercel)
5. Jangan pilih "Initialize with README" (sudah ada)
6. Click **Create Repository**

### B. Push Project Local ke GitHub
```bash
# Buka terminal di folder project (e:\Semester 6\SCM\zmart)
cd "e:\Semester 6\SCM\zmart"

# Inisialisasi git (jika belum)
git init

# Add semua files
git add .

# Commit pertama
git commit -m "Initial commit: Z Mart SCM Hub with Sales & Forecast features"

# Add remote GitHub
git remote add origin https://github.com/YOUR_USERNAME/zmart-scm-hub.git

# Push ke main branch
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy ke Vercel

### A. Connect Repository
1. Buka https://vercel.com
2. Login dengan GitHub account (agar mudah)
3. Click **"New Project"**
4. Click **"Import Git Repository"**
5. Search & pilih `zmart-scm-hub`
6. Click **Import**

### B. Configure Project Settings
Vercel akan auto-detect Vite:
- **Framework Preset**: Vite ✓
- **Root Directory**: ./ ✓
- **Build Command**: `npm run build` ✓
- **Output Directory**: `dist` ✓
- **Install Command**: `npm install` ✓

Semua sudah OK, tinggal klik **Deploy** ✓

### C. Deployment Success
Tunggu ~2-3 menit, Vercel akan:
1. Pull code dari GitHub
2. Install dependencies
3. Run `npm run build`
4. Deploy ke production
5. Menyediakan URL: `https://zmart-scm-hub.vercel.app`

---

## Step 3: Custom Domain (Optional)

Setelah deployment berhasil:
1. Di Vercel dashboard → **Project Settings**
2. Tab **Domains**
3. Tambah custom domain jika ada

---

## Step 4: Auto-Deploy dari GitHub

Sekarang setiap kali push ke GitHub, Vercel otomatis:
1. Detect push
2. Rebuild
3. Redeploy

### Workflow:
```bash
# Edit files locally
# ...

# Push ke GitHub
git add .
git commit -m "Fix: Add CSV export feature"
git push

# Vercel otomatis rebuild & deploy dalam 1-2 menit! ✅
```

---

## Useful Commands

```bash
# Test build locally sebelum push
npm run build

# Run build output locally untuk test
npm run preview

# Check git status
git status

# View deployment logs di Vercel
# Buka: https://vercel.com/dashboard
```

---

## Troubleshooting

### Build Error di Vercel
1. Check **Deployments** tab di Vercel dashboard
2. Lihat error message
3. Fix di local
4. Push lagi ke GitHub

### Blank Page
- Clear browser cache: `Ctrl + Shift + R`
- Check browser console (F12) untuk error

### Dependencies Issue
- Pastikan `package.json` lengkap: ✓ react, recharts, lucide-react, date-fns
- Run `npm install` di local sebelum push

---

## Files Structure
```
zmart-scm-hub/
├── src/
│   ├── pages/
│   │   ├── Sales.jsx        (✨ NEW: POS System)
│   │   ├── Forecast.jsx     (🚀 ML Forecasting)
│   │   ├── Dashboard.jsx
│   │   ├── Inventori.jsx
│   │   └── ...
│   ├── utils/
│   │   ├── helpers.js       (✨ NEW: CSV Export)
│   │   └── data.js
│   ├── App.jsx
│   └── main.jsx
├── vercel.json              (✨ NEW: Vercel Config)
├── vite.config.js
├── package.json
├── .gitignore
└── README.md
```

---

## API & Data
- ✅ localStorage (browser-based, no backend needed)
- ✅ All data persisted locally
- ✅ CSV export working
- ✅ No external API dependencies

---

## Features Deployed
✅ Dashboard dengan KPI  
✅ POS/Kasir System dengan Stock Management  
✅ Smart Forecasting dengan 4 ML methods  
✅ Inventory Management  
✅ e-Procurement  
✅ Supplier Management  
✅ CSV Export (30-day recap)

---

**Ready to Deploy? Let's Go! 🚀**
