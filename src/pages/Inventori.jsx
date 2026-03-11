import { useState, useMemo } from "react";
import { Package, CheckCircle, AlertTriangle, XCircle, Search, Plus, Check } from "lucide-react";
import { Edit2, Trash2 } from "lucide-react";

import { StatCard, StockBadge, Modal, FormGroup, Grid2 } from "../lib";
import { getStockStatus, fmt, CATEGORIES, UNITS } from "../utils/helpers";

const EMPTY_PRODUCT = {
  name: "", sku: "", category: "Minuman", unit: "pcs",
  selling_price: "", cost_price: "", current_stock: 0,
  safety_stock: 10, reorder_point: 20, reorder_quantity: 50,
  lead_time_days: 3, supplier_id: "", supplier_name: "", is_active: true,
};

export default function Inventori({ products, setProducts, suppliers }) {
  const [search, setSearch]           = useState("");
  const [catFilter, setCatFilter]     = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal]             = useState(null);
  const [form, setForm]               = useState(EMPTY_PRODUCT);
  const [editId, setEditId]           = useState(null);

  const filtered = useMemo(() =>
    products.filter(p => {
      const q = search.toLowerCase();
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
      if (catFilter && p.category !== catFilter) return false;
      if (statusFilter && getStockStatus(p) !== statusFilter) return false;
      return true;
    }), [products, search, catFilter, statusFilter]);

  const counts = useMemo(() => {
    const c = { kritis: 0, rendah: 0, normal: 0 };
    products.forEach(p => c[getStockStatus(p)]++);
    return c;
  }, [products]);

  const openAdd  = () => { setForm({ ...EMPTY_PRODUCT }); setModal("add"); };
  const openEdit = (p) => { setForm({ ...p }); setEditId(p.id); setModal("edit"); };
  const handleDelete = (id) => { if (window.confirm("Hapus produk ini?")) setProducts(ps => ps.filter(p => p.id !== id)); };

  const handleSave = () => {
    if (!form.name || !form.sku) return alert("Nama dan SKU wajib diisi");
    if (modal === "add") {
      setProducts(ps => [...ps, { ...form, id: `P${Date.now()}`, selling_price: +form.selling_price, cost_price: +form.cost_price }]);
    } else {
      setProducts(ps => ps.map(p => p.id === editId ? { ...form, id: editId, selling_price: +form.selling_price, cost_price: +form.cost_price } : p));
    }
    setModal(null);
  };

  const sf = (k) => (e) => setForm(x => ({ ...x, [k]: e.target.value }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
        <StatCard icon={Package}       label="Total Produk"  value={products.length}  color="primary" small />
        <StatCard icon={CheckCircle}   label="Stok Normal"   value={counts.normal}    color="success" small />
        <StatCard icon={AlertTriangle} label="Stok Rendah"   value={counts.rendah}    color="warning" small />
        <StatCard icon={XCircle}       label="Stok Kritis"   value={counts.kritis}    color="danger"  small />
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", borderBottom: "1px solid var(--border)" }}>
          <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
            <input placeholder="Cari nama / SKU..." style={{ paddingLeft: 32 }} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select style={{ width: 160 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="">Semua Kategori</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select style={{ width: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="kritis">Kritis</option>
            <option value="rendah">Rendah</option>
            <option value="normal">Normal</option>
          </select>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={15} />Tambah Produk</button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr><th>Nama / SKU</th><th>Kategori</th><th>Stok</th><th>ROP</th><th>Safety Stock</th><th>Harga Jual</th><th>Supplier</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{p.sku}</div>
                  </td>
                  <td><span className="badge" style={{ background: "var(--muted-light)", color: "var(--muted)" }}>{p.category}</span></td>
                  <td><StockBadge p={p} /></td>
                  <td style={{ color: "var(--muted)", fontSize: 13 }}>{p.reorder_point}</td>
                  <td style={{ color: "var(--muted)", fontSize: 13 }}>{p.safety_stock}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(p.selling_price)}</td>
                  <td style={{ fontSize: 12, color: "var(--muted)", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.supplier_name || "-"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-ghost" style={{ padding: "6px 8px" }} onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                      <button className="btn btn-ghost" style={{ padding: "6px 8px", color: "var(--danger)" }} onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: "center", color: "var(--muted)", padding: 32 }}>Tidak ada produk ditemukan</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <Modal title={modal === "add" ? "Tambah Produk" : "Edit Produk"} onClose={() => setModal(null)} large>
          <Grid2>
            <FormGroup label="Nama Produk *"><input value={form.name} onChange={sf("name")} /></FormGroup>
            <FormGroup label="SKU *"><input className="mono" value={form.sku} onChange={sf("sku")} /></FormGroup>
            <FormGroup label="Kategori">
              <select value={form.category} onChange={sf("category")}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Satuan">
              <select value={form.unit} onChange={sf("unit")}>
                {UNITS.map(u => <option key={u}>{u}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Harga Jual (Rp)"><input type="number" value={form.selling_price} onChange={sf("selling_price")} /></FormGroup>
            <FormGroup label="Harga Beli (Rp)"><input type="number" value={form.cost_price} onChange={sf("cost_price")} /></FormGroup>
            <FormGroup label="Stok Saat Ini"><input type="number" value={form.current_stock} onChange={sf("current_stock")} /></FormGroup>
            <FormGroup label="Safety Stock"><input type="number" value={form.safety_stock} onChange={sf("safety_stock")} /></FormGroup>
            <FormGroup label="Reorder Point"><input type="number" value={form.reorder_point} onChange={sf("reorder_point")} /></FormGroup>
            <FormGroup label="Reorder Quantity"><input type="number" value={form.reorder_quantity} onChange={sf("reorder_quantity")} /></FormGroup>
            <FormGroup label="Lead Time (hari)"><input type="number" value={form.lead_time_days} onChange={sf("lead_time_days")} /></FormGroup>
            <FormGroup label="Supplier">
              <select value={form.supplier_id} onChange={e => {
                const s = suppliers.find(x => x.id === e.target.value);
                setForm(f => ({ ...f, supplier_id: e.target.value, supplier_name: s?.name || "" }));
              }}>
                <option value="">-- Pilih Supplier --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormGroup>
          </Grid2>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Batal</button>
            <button className="btn btn-primary" onClick={handleSave}><Check size={15} />Simpan</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
