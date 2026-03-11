// ─── FORMAT HELPERS ───────────────────────────────────────────────────────────

export const fmt = (n) =>
  "Rp " + Math.round(n).toLocaleString("id-ID");

export const fmtShort = (n) =>
  n >= 1e9
    ? `Rp ${(n / 1e9).toFixed(1)}M`
    : n >= 1e6
    ? `Rp ${(n / 1e6).toFixed(1)}jt`
    : fmt(n);

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

// ─── STOCK HELPERS ────────────────────────────────────────────────────────────

export const getStockStatus = (p) => {
  if (p.current_stock <= p.safety_stock) return "kritis";
  if (p.current_stock <= p.reorder_point) return "rendah";
  return "normal";
};

// ─── SUPPLIER SCORE ───────────────────────────────────────────────────────────

export const calcScore = (s) => {
  const response = Math.max(0, 100 - (s.lead_time_days - 1) * 5);
  return Math.round(
    s.on_time_delivery_rate * 0.4 + s.accuracy_rate * 0.4 + response * 0.2
  );
};

// ─── PO NUMBER GENERATOR ──────────────────────────────────────────────────────

export const genPONumber = () => {
  const d = new Date();
  const ds = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `PO-${ds}-${String(Math.floor(Math.random() * 900 + 100)).padStart(3, "0")}`;
};

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

// ─── CSV EXPORT HELPERS ───────────────────────────────────────────────────────

/**
 * Konversi array of objects menjadi CSV string
 * @param {Array} data - Array of objects
 * @param {Array} headers - Column headers
 * @returns {string} CSV string
 */
export const arrayToCSV = (data, headers) => {
  if (data.length === 0) return "";

  // CSV header row
  const csvHeader = headers.map(h => `"${h}"`).join(",");

  // CSV data rows
  const csvRows = data.map(row =>
    headers.map(header => {
      let value = row[header] || "";
      // Escape quotes and wrap in quotes if contains comma or newline
      if (typeof value === "string") {
        value = value.replace(/"/g, '""');
        if (value.includes(",") || value.includes("\n") || value.includes('"')) {
          value = `"${value}"`;
        }
      }
      return value;
    }).join(",")
  );

  return [csvHeader, ...csvRows].join("\n");
};

/**
 * Download CSV ke browser
 * @param {string} csvContent - CSV string content
 * @param {string} filename - Nama file
 */
export const downloadCSV = (csvContent, filename) => {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Get sales & stock movements untuk 30 hari terakhir, merged berdasarkan tanggal & produk
 * @param {number} days - Jumlah hari (default 30)
 * @returns {Array} Array of merged records
 */
export const getLast30DaysSalesWithMovements = (days = 30) => {
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - days + 1);

  // Get sales dari localStorage
  const salesStored = localStorage.getItem("__sales__");
  const allSales = salesStored ? JSON.parse(salesStored) : [];

  // Get movements dari localStorage
  const movementsStored = localStorage.getItem("__movements__");
  const allMovements = movementsStored ? JSON.parse(movementsStored) : [];

  // Filter by date range
  const filteredSales = allSales.filter(s => {
    const saleDate = new Date(s.sale_date);
    return saleDate >= startDate && saleDate <= today;
  });

  const filteredMovements = allMovements.filter(m => {
    const mvDate = new Date(m.movement_date);
    return mvDate >= startDate && mvDate <= today && m.movement_type === "Keluar";
  });

  // Merge: untuk setiap movement, cari item dari sales
  const records = [];

  filteredMovements.forEach(movement => {
    // Cari sale yang contain product ini
    const relevantSale = filteredSales.find(s =>
      s.items.some(item => item.product_id === movement.product_id)
    );

    records.push({
      tanggal: movement.movement_date,
      nama_produk: movement.product_name,
      penjualan_unit: movement.quantity,
      perubahan_stok: `-${movement.quantity}`,
      sisa_stok_akhir: movement.stock_after,
      keterangan: movement.notes || (relevantSale ? relevantSale.transaction_id : "—"),
    });
  });

  // Sort by tanggal (ascending)
  return records.sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
};

/**
 * Format date untuk filename (YYYY-MM-DD)
 */
export const getMonthLabel = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();
  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  return `${monthNames[today.getMonth()]} ${year}`;
};

export const CATEGORIES = [
  "Minuman", "Makanan Ringan", "Sembako", "Kebersihan",
  "Frozen Food", "Rokok", "ATK", "Lainnya",
];

export const UNITS = ["pcs", "kg", "liter", "pack", "box", "botol", "sachet"];

export const PAYMENT_TERMS = ["COD", "Net 7", "Net 14", "Net 30"];

export const STATUS_COLORS = {
  "Draft":               { bg: "#f1f5f9", color: "#64748b" },
  "Menunggu Approval":   { bg: "#fef3c7", color: "#b45309" },
  "Disetujui":           { bg: "#dbeafe", color: "#1d4ed8" },
  "Dikirim":             { bg: "#e0f2fe", color: "#0369a1" },
  "Sebagian Diterima":   { bg: "#ede9fe", color: "#6d28d9" },
  "Diterima":            { bg: "#dcfce7", color: "#15803d" },
  "Dibatalkan":          { bg: "#fee2e2", color: "#b91c1c" },
  "Aktif":               { bg: "#dcfce7", color: "#15803d" },
  "Tidak Aktif":         { bg: "#fef3c7", color: "#b45309" },
  "Blacklist":           { bg: "#fee2e2", color: "#b91c1c" },
};
