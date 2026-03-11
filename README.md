# Z Mart SCM Hub 🏪

Aplikasi **Supply Chain Management** untuk minimarket UMKM berbasis React + Vite + Tailwind CSS.

## Fitur

- 📊 **Dashboard** — StatCards, chart penjualan & distribusi stok, alert kritis
- 📦 **Inventori** — CRUD produk, filter, badge status stok
- 🤖 **Smart Forecast** — Moving Average + Exponential Smoothing, proyeksi 14 hari
- 🛒 **e-Procurement** — Workflow PO, Auto-ROP alert, approval flow
- 👥 **Manajemen Supplier** — Scorecard otomatis, RadarChart kinerja

## Quick Start

```bash
# Install dependencies
npm install

# Jalankan dev server
npm run dev

# Build production
npm run build
```

## Struktur Folder

```
src/
├── lib/          # Komponen UI reusable (Modal, StatCard, Badge, dll)
├── pages/        # Halaman aplikasi (Dashboard, Inventori, dll)
├── utils/        # Data sampel & helper functions
├── App.jsx       # Root component + state management
├── index.css     # Global styles & CSS variables
├── Layout.jsx    # Sidebar + Topbar layout
├── main.jsx      # Entry point
└── pages.config.js  # Konfigurasi navigasi
```

## Tech Stack

- ⚛️ React 18
- ⚡ Vite
- 🎨 Tailwind CSS
- 📈 Recharts
- 🎯 Lucide React Icons
