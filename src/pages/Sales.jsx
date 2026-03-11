import { useState, useEffect, useMemo } from "react";
import {
  Search,
  ShoppingCart,
  Trash2,
  CheckCircle,
  Banknote,
  Smartphone,
  CreditCard,
  AlertCircle,
  Download,
} from "lucide-react";
import { fmt, fmtDate, arrayToCSV, downloadCSV, getLast30DaysSalesWithMovements, getMonthLabel } from "../utils/helpers";
import { dStr } from "../utils/data";

const today = new Date().toISOString().split("T")[0];

export default function Sales({ products, setProducts }) {
  // ─── TABS & FILTER ────────────────────────────────────────────────────────
  const [currentTab, setCurrentTab] = useState("kasir");
  const [dateFilter, setDateFilter] = useState(today);

  // ─── KASIR STATE ──────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState("cash");
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");

  // ─── RIWAYAT STATE ────────────────────────────────────────────────────────
  const [sales, setSales] = useState(() => {
    const stored = localStorage.getItem("__sales__");
    return stored ? JSON.parse(stored) : [];
  });

  // ─── COMPUTED ──────────────────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return products.filter(
      p =>
        p.is_active &&
        (p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query))
    );
  }, [products, searchQuery]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.selling_price * item.quantity, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const filteredSales = useMemo(() => {
    return sales.filter(s => s.sale_date === dateFilter).sort((a, b) => new Date(b.sale_date) - new Date(a.sale_date));
  }, [sales, dateFilter]);

  const omzetHariIni = useMemo(() => {
    return filteredSales.reduce((sum, s) => sum + s.total_amount, 0);
  }, [filteredSales]);

  // ─── KASIR HANDLERS ────────────────────────────────────────────────────────
  const handleAddToCart = (product) => {
    if (product.current_stock === 0) return;

    setCart((prev) => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id && item.quantity < product.current_stock
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          sku: product.sku,
          selling_price: product.selling_price,
          quantity: 1,
          current_stock: product.current_stock,
        },
      ];
    });
    setSearchQuery("");
  };

  const handleUpdateQuantity = (productId, newQty) => {
    const product = products.find(p => p.id === productId);
    if (newQty < 1) {
      handleRemoveFromCart(productId);
      return;
    }
    if (newQty > product.current_stock) return;

    setCart((prev) =>
      prev.map(item =>
        item.id === productId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter(item => item.id !== productId));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Generate transaction ID: TRX-YYYYMMDD-XXXX
    const dateStr = today.replace(/-/g, "");
    const random = String(Math.floor(Math.random() * 9000 + 1000));
    const transactionId = `TRX-${dateStr}-${random}`;

    // Create Sale entity
    const newSale = {
      id: `SALE-${Date.now()}`,
      transaction_id: transactionId,
      sale_date: today,
      items: cart.map(item => ({
        product_id: item.id,
        product_name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: item.selling_price,
        subtotal: item.selling_price * item.quantity,
      })),
      total_amount: cartTotal,
      payment_method: selectedPayment,
      cashier: "Kasir 1",
    };

    // Update product stock & create stock movements
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(c => c.id === product.id);
      if (!cartItem) return product;

      const stockBefore = product.current_stock;
      const stockAfter = stockBefore - cartItem.quantity;

      // Record movement
      const newMovement = {
        id: `MV-${Date.now()}-${product.id}`,
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        movement_type: "Keluar",
        quantity: cartItem.quantity,
        stock_before: stockBefore,
        stock_after: stockAfter,
        reference: transactionId,
        notes: `Penjualan - ${getPaymentLabel(selectedPayment)}`,
        movement_date: today,
      };

      // Store movement (if you have movements state)
      const stored = localStorage.getItem("__movements__");
      const movements = stored ? JSON.parse(stored) : [];
      movements.push(newMovement);
      localStorage.setItem("__movements__", JSON.stringify(movements));

      return {
        ...product,
        current_stock: stockAfter,
      };
    });

    // Update all data
    setProducts(updatedProducts);
    setSales(prev => {
      const updated = [...prev, newSale];
      localStorage.setItem("__sales__", JSON.stringify(updated));
      return updated;
    });

    // Show success
    setLastTransaction(newSale);
    setShowSuccess(true);
    setCart([]);
  };

  const handleNewTransaction = () => {
    setShowSuccess(false);
    setLastTransaction(null);
  };

  const getPaymentLabel = (method) => {
    const map = {
      cash: "Tunai",
      qris: "QRIS",
      transfer: "Transfer",
      debit: "Debit",
    };
    return map[method] || method;
  };

  const getPaymentIcon = (method) => {
    const map = {
      cash: <Banknote size={20} />,
      qris: <Smartphone size={20} />,
      transfer: <CreditCard size={20} />,
      debit: <CreditCard size={20} />,
    };
    return map[method];
  };

  // ─── EXPORT CSV HANDLER ────────────────────────────────────────────────────
  const handleExportMonthlyRecap = async () => {
    setIsExporting(true);
    setExportMessage("");

    try {
      // Simulasi processing delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Get merged sales & movements data untuk 30 hari terakhir
      const recordsData = getLast30DaysSalesWithMovements(30);

      if (recordsData.length === 0) {
        setExportMessage("⚠️ Tidak ada data penjualan dalam 30 hari terakhir");
        setIsExporting(false);
        return;
      }

      // Define CSV headers & fields
      const csvHeaders = ["Tanggal", "Nama Produk", "Penjualan (Unit)", "Perubahan Stok (+/-)", "Sisa Stok Akhir", "Keterangan"];
      const fieldNames = ["tanggal", "nama_produk", "penjualan_unit", "perubahan_stok", "sisa_stok_akhir", "keterangan"];

      // Map records to match header fields (for CSV)
      const mappedData = recordsData.map(record => {
        const obj = {};
        fieldNames.forEach((field, index) => {
          obj[csvHeaders[index]] = record[field] || "—";
        });
        return obj;
      });

      // Convert to CSV
      const csvContent = arrayToCSV(mappedData, csvHeaders);

      // Generate filename dengan nama bulan
      const monthLabel = getMonthLabel();
      const filename = `Rekap_Penjualan_Stok_${monthLabel.replace(/\s+/g, "_")}.csv`;

      // Download
      downloadCSV(csvContent, filename);

      setExportMessage(`✅ File "${filename}" berhasil diunduh! (${recordsData.length} records)`);
      
      // Clear message after 3 seconds
      setTimeout(() => setExportMessage(""), 3000);
    } catch (error) {
      console.error("Export error:", error);
      setExportMessage("❌ Gagal mengeksport file. Silahkan coba lagi.");
    } finally {
      setIsExporting(false);
    }
  };

  // ─── RENDER KASIR TAB ──────────────────────────────────────────────────────
  const renderKasir = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, height: "calc(100vh - 220px)" }}>
      {/* Left Panel - Product Search */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Search Input */}
        <div style={{ position: "relative" }}>
          <Search size={18} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
          <input
            type="text"
            placeholder="Cari produk atau scan SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
            className="card"
            style={{
              width: "100%",
              paddingLeft: 40,
              paddingRight: 12,
              paddingTop: 12,
              paddingBottom: 12,
              fontSize: 14,
              border: "1px solid #e2e8f0",
            }}
          />
        </div>

        {/* Products Grid */}
        <div style={{ flex: 1, overflowY: "auto" }} className="scrollbar-thin">
          {searchQuery === "" ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#94a3b8" }}>
              <ShoppingCart size={48} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ fontSize: 14, fontWeight: 500 }}>Cari produk untuk memulai</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#94a3b8" }}>
              <AlertCircle size={48} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ fontSize: 14, fontWeight: 500 }}>Produk tidak ditemukan</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleAddToCart(product)}
                  disabled={product.current_stock === 0}
                  className="card"
                  style={{
                    padding: 12,
                    textAlign: "left",
                    cursor: product.current_stock === 0 ? "not-allowed" : "pointer",
                    opacity: product.current_stock === 0 ? 0.4 : 1,
                    border: "1px solid #e2e8f0",
                    transition: "all .15s",
                  }}
                  onMouseEnter={(e) => !product.current_stock === 0 && (e.currentTarget.style.borderColor = "var(--primary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#e2e8f0")}
                >
                  <h5 style={{ fontSize: 13, fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>{product.name}</h5>
                  <p style={{ fontSize: 11, fontFamily: "monospace", color: "#64748b", marginBottom: 6 }}>{product.sku}</p>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "var(--primary)", marginBottom: 8 }}>{fmt(product.selling_price)}</p>
                  <div style={{ fontSize: 11, fontWeight: 500 }}>
                    {product.current_stock === 0 ? (
                      <span style={{ color: "#dc2626", display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#dc2626" }}></span>
                        Habis
                      </span>
                    ) : product.current_stock <= product.safety_stock ? (
                      <span style={{ color: "#ea580c", display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#ea580c" }}></span>
                        Stok Terbatas
                      </span>
                    ) : (
                      <span style={{ color: "#16a34a", display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#16a34a" }}></span>
                        Stok OK
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Panel - Cart */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
        {/* Cart Header */}
        <div style={{ padding: "12px 16px", background: "#f8fafc", borderRadius: 8, borderBottom: "2px solid #e2e8f0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>Keranjang</h4>
            <span style={{ background: "var(--primary)", color: "#fff", fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 12 }}>
              {cartItemCount}
            </span>
          </div>
        </div>

        {/* Cart Items */}
        <div style={{ flex: 1, overflowY: "auto", paddingRight: 8 }} className="scrollbar-thin">
          {cart.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#94a3b8" }}>
              <ShoppingCart size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ fontSize: 12, fontWeight: 500 }}>Keranjang kosong</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: 10,
                    background: "#f8fafc",
                    borderRadius: 6,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, flex: 1 }}>{item.name}</span>
                    <button
                      onClick={() => handleRemoveFromCart(item.id)}
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748b",
                        padding: 2,
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <p style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>{fmt(item.selling_price)}</p>

                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        border: "1px solid #e2e8f0",
                        background: "#fff",
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      -
                    </button>
                    <span style={{ flex: 1, textAlign: "center", fontWeight: 600 }}>{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.current_stock}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        border: "1px solid #e2e8f0",
                        background: "#fff",
                        cursor: item.quantity >= item.current_stock ? "not-allowed" : "pointer",
                        fontSize: 12,
                        fontWeight: 700,
                        opacity: item.quantity >= item.current_stock ? 0.5 : 1,
                      }}
                    >
                      +
                    </button>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", color: "var(--primary)", fontWeight: 600 }}>
                    <span>Subtotal</span>
                    <span>{fmt(item.selling_price * item.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div style={{ paddingTop: 12, borderTop: "1px solid #e2e8f0" }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: "#64748b", marginBottom: 8 }}>METODE PEMBAYARAN</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {[
              { value: "cash", label: "Tunai", icon: Banknote },
              { value: "qris", label: "QRIS", icon: Smartphone },
              { value: "transfer", label: "Transfer", icon: CreditCard },
              { value: "debit", label: "Debit", icon: CreditCard },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setSelectedPayment(value)}
                style={{
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: selectedPayment === value ? "2px solid var(--primary)" : "1px solid #e2e8f0",
                  background: selectedPayment === value ? "rgba(37, 99, 235, 0.1)" : "#fff",
                  color: selectedPayment === value ? "var(--primary)" : "#64748b",
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: selectedPayment === value ? 700 : 500,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Checkout Box */}
        <div style={{ paddingTop: 12, borderTop: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>{cartItemCount} item</span>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>Total</p>
              <p style={{ fontSize: 20, fontWeight: 900, color: "var(--primary)", margin: 0 }}>{fmt(cartTotal)}</p>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            style={{
              width: "100%",
              height: 48,
              background: cart.length === 0 ? "#cbd5e1" : "var(--primary)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: cart.length === 0 ? "not-allowed" : "pointer",
              transition: "all .15s",
            }}
            onMouseEnter={(e) => cart.length > 0 && (e.currentTarget.style.opacity = "0.9")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Bayar Sekarang
          </button>
        </div>
      </div>
    </div>
  );

  // ─── RENDER RIWAYAT TAB ────────────────────────────────────────────────────
  const renderRiwayat = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Filter & Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ padding: 16, background: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 8 }}>
              Filter Tanggal
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="card"
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #e2e8f0",
              }}
            />
          </div>

          {/* Export CV Button */}
          <button
            onClick={handleExportMonthlyRecap}
            disabled={isExporting}
            style={{
              padding: "10px 14px",
              background: "var(--primary)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: isExporting ? "not-allowed" : "pointer",
              opacity: isExporting ? 0.7 : 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => !isExporting && (e.currentTarget.style.background = "var(--primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--primary)")}
            title="Ekspor 30 hari data penjualan & stok ke CSV"
          >
            <Download size={16} />
            {isExporting ? "Loading..." : "Unduh Rekap CSV"}
          </button>

          {/* Export Message/Notification */}
          {exportMessage && (
            <div style={{
              padding: "10px 12px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 500,
              background: exportMessage.includes("✅") ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
              color: exportMessage.includes("✅") ? "#10b981" : "#ef4444",
              border: `1px solid ${exportMessage.includes("✅") ? "#86efac" : "#fca5a5"}`,
            }}>
              {exportMessage}
            </div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ padding: 16, background: "rgba(16, 185, 129, 0.1)", borderRadius: 8, borderLeft: "4px solid #10b981" }}>
            <p style={{ fontSize: 12, color: "#64748b", margin: 0, marginBottom: 4 }}>Total Omzet</p>
            <p style={{ fontSize: 18, fontWeight: 900, color: "#10b981", margin: 0 }}>{fmt(omzetHariIni)}</p>
          </div>
          <div style={{ padding: 16, background: "rgba(37, 99, 235, 0.1)", borderRadius: 8, borderLeft: "4px solid #2563eb" }}>
            <p style={{ fontSize: 12, color: "#64748b", margin: 0, marginBottom: 4 }}>Transaksi</p>
            <p style={{ fontSize: 18, fontWeight: 900, color: "#2563eb", margin: 0 }}>{filteredSales.length}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e2e8f0", background: "#f8fafc" }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: "#64748b" }}>ID Transaksi</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: "#64748b" }}>Tanggal</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: "#64748b" }}>Jumlah Item</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: "#64748b" }}>Metode</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: "#64748b" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "40px 16px", textAlign: "center", color: "#94a3b8" }}>
                    Tidak ada transaksi pada tanggal ini
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td style={{ padding: "12px 16px", fontFamily: "monospace", fontWeight: 700, color: "var(--primary)" }}>
                      {sale.transaction_id}
                    </td>
                    <td style={{ padding: "12px 16px" }}>{fmtDate(sale.sale_date)}</td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      {sale.items.reduce((sum, item) => sum + item.quantity, 0)}
                    </td>
                    <td style={{ padding: "12px 16px" }}>{getPaymentLabel(sale.payment_method)}</td>
                    <td style={{ padding: "12px 16px", textAlign: "right", color: "var(--primary)", fontWeight: 700 }}>
                      {fmt(sale.total_amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ─── MAIN RENDER ───────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 12, borderBottom: "2px solid #e2e8f0", paddingBottom: 0 }}>
        {[
          { id: "kasir", label: "KASIR" },
          { id: "riwayat", label: "RIWAYAT" },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setCurrentTab(id)}
            style={{
              padding: "12px 20px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 700,
              color: currentTab === id ? "var(--primary)" : "#94a3b8",
              borderBottom: currentTab === id ? "3px solid var(--primary)" : "none",
              transition: "all .15s",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {currentTab === "kasir" ? renderKasir() : renderRiwayat()}

      {/* Success Overlay */}
      {showSuccess && lastTransaction && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
        >
          <div
            className="card"
            style={{
              padding: 32,
              maxWidth: 400,
              textAlign: "center",
              background: "#fff",
            }}
          >
            <CheckCircle size={56} style={{ margin: "0 auto 16px", color: "#10b981" }} />
            <h3 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 8px", color: "#1e293b" }}>
              Pembayaran Berhasil!
            </h3>
            <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 16px" }}>{lastTransaction.transaction_id}</p>

            <p style={{ fontSize: 24, fontWeight: 900, color: "var(--primary)", margin: "16px 0" }}>
              {fmt(lastTransaction.total_amount)}
            </p>

            <p style={{ fontSize: 12, color: "#64748b", margin: "16px 0" }}>
              {lastTransaction.items.reduce((sum, item) => sum + item.quantity, 0)} item · {getPaymentLabel(lastTransaction.payment_method)}
            </p>

            <p style={{ fontSize: 11, color: "#94a3b8", margin: "12px 0 20px", fontStyle: "italic" }}>
              Stok produk telah diperbarui otomatis
            </p>

            <button
              onClick={handleNewTransaction}
              style={{
                width: "100%",
                padding: "12px 16px",
                background: "var(--primary)",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Transaksi Baru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
