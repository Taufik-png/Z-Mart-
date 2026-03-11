// ─── DATE HELPER ────────────────────────────────────────────────────────────
const today = new Date();
export const dStr = (d = 0) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + d);
  return dt.toISOString().split("T")[0];
};

// ─── SUPPLIERS ───────────────────────────────────────────────────────────────
export const initSuppliers = [
  { id:"S1", name:"PT. Indomie Indofood", code:"IND-001", contact_person:"Budi Santoso", phone:"021-5551234", email:"budi@indofood.co.id", address:"Jl. Jend. Sudirman No.1, Jakarta", payment_terms:"Net 14", lead_time_days:3, on_time_delivery_rate:88, accuracy_rate:92, total_orders:45, total_late_orders:5, scorecard_score:89, status:"Aktif", categories:"Makanan Ringan,Minuman" },
  { id:"S2", name:"CV. Segar Distribusi", code:"SGR-002", contact_person:"Siti Rahayu", phone:"031-5559876", email:"siti@sgardist.co.id", address:"Jl. Raya Darmo No.12, Surabaya", payment_terms:"Net 7", lead_time_days:2, on_time_delivery_rate:98, accuracy_rate:97, total_orders:62, total_late_orders:1, scorecard_score:96, status:"Aktif", categories:"Minuman,Makanan Segar" },
  { id:"S3", name:"UD. Cahaya Alat Tulis", code:"CHY-003", contact_person:"Hendra Wijaya", phone:"0274-555321", email:"hendra@cahayatk.id", address:"Jl. Malioboro No.5, Yogyakarta", payment_terms:"COD", lead_time_days:5, on_time_delivery_rate:92, accuracy_rate:95, total_orders:48, total_late_orders:3, scorecard_score:91, status:"Aktif", categories:"Alat Tulis,Perlengkapan Sekolah" },
  { id:"S4", name:"PT. Unilever Indonesia", code:"UNI-004", contact_person:"Dewi Kusuma", phone:"021-7778888", email:"dewi@unilever.com", address:"Jl. Gatot Subroto No.15, Jakarta", payment_terms:"Net 30", lead_time_days:4, on_time_delivery_rate:87, accuracy_rate:91, total_orders:38, total_late_orders:5, scorecard_score:88, status:"Aktif", categories:"Kebersihan,Perawatan" },
  { id:"S5", name:"CV. Elektronik Terpadu", code:"ELK-005", contact_person:"Agus Firmansyah", phone:"024-5553344", email:"agus@elektronikterpadu.id", address:"Jl. Pemuda No.22, Semarang", payment_terms:"Net 7", lead_time_days:3, on_time_delivery_rate:85, accuracy_rate:88, total_orders:35, total_late_orders:5, scorecard_score:85, status:"Aktif", categories:"Aksesoris Elektronik,Gadget" },
];

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export const initProducts = [
  { id:"P01", name:"Aqua 600ml", sku:"AQU-600", category:"Minuman", unit:"botol", selling_price:4000, cost_price:2800, current_stock:8, safety_stock:20, reorder_point:40, reorder_quantity:120, lead_time_days:2, supplier_id:"S2", supplier_name:"CV. Segar Distribusi", is_active:true },
  { id:"P02", name:"Indomie Goreng", sku:"IND-GOR", category:"Makanan Ringan", unit:"pcs", selling_price:3500, cost_price:2200, current_stock:5, safety_stock:30, reorder_point:60, reorder_quantity:200, lead_time_days:3, supplier_id:"S1", supplier_name:"PT. Indomie Indofood", is_active:true },
  { id:"P03", name:"Notebook A4 (100 halaman)", sku:"NTB-A4", category:"Alat Tulis", unit:"pcs", selling_price:15000, cost_price:10000, current_stock:3, safety_stock:15, reorder_point:25, reorder_quantity:50, lead_time_days:3, supplier_id:"S3", supplier_name:"UD. Cahaya Alat Tulis", is_active:true },
  { id:"P04", name:"Pulpen Ballpoint (1 box = 50 pcs)", sku:"PLP-BOX", category:"Alat Tulis", unit:"box", selling_price:45000, cost_price:30000, current_stock:45, safety_stock:10, reorder_point:20, reorder_quantity:50, lead_time_days:4, supplier_id:"S3", supplier_name:"UD. Cahaya Alat Tulis", is_active:true },
  { id:"P05", name:"Pocari Sweat 350ml", sku:"POC-350", category:"Minuman", unit:"botol", selling_price:8000, cost_price:5500, current_stock:28, safety_stock:15, reorder_point:30, reorder_quantity:96, lead_time_days:2, supplier_id:"S2", supplier_name:"CV. Segar Distribusi", is_active:true },
  { id:"P06", name:"Teh Botol Sosro 450ml", sku:"TEH-450", category:"Minuman", unit:"botol", selling_price:5000, cost_price:3200, current_stock:52, safety_stock:20, reorder_point:40, reorder_quantity:144, lead_time_days:2, supplier_id:"S2", supplier_name:"CV. Segar Distribusi", is_active:true },
  { id:"P07", name:"Pensil Kayu (1 dos = 12 batang)", sku:"PSL-DOS", category:"Alat Tulis", unit:"dos", selling_price:18000, cost_price:12000, current_stock:18, safety_stock:10, reorder_point:20, reorder_quantity:60, lead_time_days:3, supplier_id:"S3", supplier_name:"UD. Cahaya Alat Tulis", is_active:true },
  { id:"P08", name:"Sabun Cuci Tangan 250ml", sku:"SAB-CTG", category:"Kebersihan", unit:"botol", selling_price:6500, cost_price:4500, current_stock:35, safety_stock:12, reorder_point:25, reorder_quantity:72, lead_time_days:4, supplier_id:"S4", supplier_name:"PT. Unilever Indonesia", is_active:true },
  { id:"P09", name:"Beng-Beng Reguler", sku:"BEN-REG", category:"Makanan Ringan", unit:"pcs", selling_price:3000, cost_price:2000, current_stock:12, safety_stock:20, reorder_point:35, reorder_quantity:100, lead_time_days:3, supplier_id:"S1", supplier_name:"PT. Indomie Indofood", is_active:true },
  { id:"P10", name:"Top Coffee Mocca", sku:"TOP-MOC", category:"Minuman", unit:"sachet", selling_price:2500, cost_price:1600, current_stock:65, safety_stock:30, reorder_point:50, reorder_quantity:150, lead_time_days:3, supplier_id:"S1", supplier_name:"PT. Indomie Indofood", is_active:true },
  { id:"P11", name:"Mie Sedaap Soto", sku:"MIE-SOT", category:"Makanan Ringan", unit:"pcs", selling_price:3200, cost_price:2100, current_stock:14, safety_stock:25, reorder_point:45, reorder_quantity:150, lead_time_days:3, supplier_id:"S1", supplier_name:"PT. Indomie Indofood", is_active:true },
  { id:"P12", name:"Highlighter Marker (Set 5 warna)", sku:"HLT-SET", category:"Alat Tulis", unit:"set", selling_price:25000, cost_price:16000, current_stock:9, safety_stock:8, reorder_point:15, reorder_quantity:36, lead_time_days:4, supplier_id:"S3", supplier_name:"UD. Cahaya Alat Tulis", is_active:true },
  { id:"P13", name:"USB Flash Drive 32GB", sku:"USB-32", category:"Aksesoris Elektronik", unit:"pcs", selling_price:85000, cost_price:55000, current_stock:12, safety_stock:5, reorder_point:10, reorder_quantity:30, lead_time_days:3, supplier_id:"S5", supplier_name:"CV. Elektronik Terpadu", is_active:true },
  { id:"P14", name:"Kabel Charger USB Type-C", sku:"CBL-USBc", category:"Aksesoris Elektronik", unit:"pcs", selling_price:35000, cost_price:20000, current_stock:22, safety_stock:8, reorder_point:15, reorder_quantity:40, lead_time_days:3, supplier_id:"S5", supplier_name:"CV. Elektronik Terpadu", is_active:true },
];

// ─── PURCHASE ORDERS ─────────────────────────────────────────────────────────
export const initPOs = [
  { id:"PO001", po_number:"PO-20250301-042", supplier_id:"S2", supplier_name:"CV. Segar Distribusi", order_date:dStr(-10), expected_delivery_date:dStr(-8), actual_delivery_date:dStr(-7), status:"Diterima", items:[{product_name:"Aqua 600ml",sku:"AQU-600",ordered_quantity:120,received_quantity:120,unit_cost:2800,subtotal:336000},{product_name:"Pocari Sweat 350ml",sku:"POC-350",ordered_quantity:96,received_quantity:96,unit_cost:5500,subtotal:528000}], total_amount:864000, notes:"Pesanan rutin minuman", triggered_by:"Auto-ROP", approved_by:"Manager", is_late:false },
  { id:"PO002", po_number:"PO-20250305-017", supplier_id:"S3", supplier_name:"UD. Cahaya Alat Tulis", order_date:dStr(-5), expected_delivery_date:dStr(-3), actual_delivery_date:null, status:"Disetujui", items:[{product_name:"Notebook A4 (100 halaman)",sku:"NTB-A4",ordered_quantity:50,received_quantity:0,unit_cost:10000,subtotal:500000},{product_name:"Pensil Kayu (1 dos = 12 batang)",sku:"PSL-DOS",ordered_quantity:60,received_quantity:0,unit_cost:12000,subtotal:720000}], total_amount:1220000, notes:"Kebutuhan semester baru", triggered_by:"Auto-ROP", approved_by:"Manager", is_late:false },
  { id:"PO003", po_number:"PO-20250307-083", supplier_id:"S1", supplier_name:"PT. Indomie Indofood", order_date:dStr(-3), expected_delivery_date:dStr(2), actual_delivery_date:null, status:"Menunggu Approval", items:[{product_name:"Indomie Goreng",sku:"IND-GOR",ordered_quantity:200,received_quantity:0,unit_cost:2200,subtotal:440000}], total_amount:440000, notes:"Stok makanan ringan kritis", triggered_by:"Manual", approved_by:"", is_late:false },
  { id:"PO004", po_number:"PO-20250308-091", supplier_id:"S5", supplier_name:"CV. Elektronik Terpadu", order_date:dStr(-1), expected_delivery_date:dStr(3), actual_delivery_date:null, status:"Draft", items:[{product_name:"USB Flash Drive 32GB",sku:"USB-32",ordered_quantity:30,received_quantity:0,unit_cost:55000,subtotal:1650000}], total_amount:1650000, notes:"Aksesoris untuk kebutuhan kuliah", triggered_by:"Manual", approved_by:"", is_late:false },
];

// ─── STOCK MOVEMENTS ─────────────────────────────────────────────────────────
const genMovements = () => {
  const mvs = [];
  initProducts.forEach(p => {
    // Hitung base demand berdasarkan reorder_quantity (estimasi penjualan bulanan)
    // Distribusi lebih natural dengan variasi tinggi
    const monthlyDemand = Math.max(p.reorder_quantity * 0.5, p.reorder_point * 0.7);
    const baseDailyDemand = Math.round(monthlyDemand / 30);
    
    for (let i = 29; i >= 0; i--) {
      // Generate quantity dengan variasi 50%-150% dari base
      // Ditambah random untuk menciptakan pola natural
      const randomFactor = 0.5 + Math.random() * 1.0; // 0.5 - 1.5
      const quantity = Math.max(
        1,
        Math.round(baseDailyDemand * randomFactor)
      );
      
      mvs.push({
        id: `MV-${p.id}-${i}`,
        product_id: p.id,
        product_name: p.name,
        sku: p.sku,
        movement_type: "Keluar",
        quantity: quantity,
        stock_before: p.current_stock + quantity * (i + 1),
        stock_after: p.current_stock + quantity * i,
        reference: "SALE",
        notes: "Penjualan harian",
        movement_date: dStr(-i),
      });
    }
  });
  return mvs;
};
export const initMovements = genMovements();

// ─── CHART DATA ───────────────────────────────────────────────────────────────
export const MOCK_SALES_14 = (() => {
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  return Array.from({ length: 14 }, (_, i) => ({
    name: days[i % 7],
    value: 1500000 + Math.random() * 2000000,
    day: i + 1,
  }));
})();

export const PIE_COLORS = ["#2563eb","#0ea5e9","#22c55e","#f59e0b","#ef4444","#8b5cf6","#ec4899","#14b8a6"];
