import { useState } from "react";
import { FileText, Clock, CheckCircle, Truck, DollarSign, Zap, Plus, Search, Send, Check, X, Eye } from "lucide-react";

import { StatCard, StatusBadge, Modal, FormGroup, Grid2 } from "../lib";
import { fmt, fmtShort, fmtDate, genPONumber } from "../utils/helpers";
import { dStr } from "../utils/data";

const EMPTY_PO   = { supplier_id: "", supplier_name: "", order_date: dStr(0), expected_delivery_date: "", notes: "", items: [], triggered_by: "Manual" };
const EMPTY_ITEM = { product_name: "", sku: "", ordered_quantity: 1, received_quantity: 0, unit_cost: 0, subtotal: 0 };

export default function Procurement({ pos, setPos, suppliers, products }) {
  const [search, setSearch]           = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal]             = useState(null);
  const [detailPO, setDetailPO]       = useState(null);
  const [form, setForm]               = useState({ ...EMPTY_PO });

  const belowROP = products.filter(p => p.current_stock <= p.reorder_point);
  const filtered = pos.filter(p => {
    const q = search.toLowerCase();
    if (q && !p.po_number.toLowerCase().includes(q) && !p.supplier_name.toLowerCase().includes(q)) return false;
    if (statusFilter && p.status !== statusFilter) return false;
    return true;
  });
  const sorted = [...filtered].sort((a, b) => new Date(b.order_date) - new Date(a.order_date));
  const counts = {
    total:   pos.length,
    waiting: pos.filter(p => p.status === "Menunggu Approval").length,
    approved:pos.filter(p => p.status === "Disetujui").length,
    done:    pos.filter(p => p.status === "Diterima").length,
    value:   pos.reduce((s, p) => s + p.total_amount, 0),
  };

  const updateStatus = (id, status) =>
    setPos(ps => ps.map(p => p.id === id ? { ...p, status, approved_by: status === "Disetujui" ? "Manager" : p.approved_by } : p));

  const addItem    = () => setForm(f => ({ ...f, items: [...f.items, { ...EMPTY_ITEM }] }));
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const updateItem = (i, k, v) => setForm(f => {
    const items = [...f.items];
    items[i] = { ...items[i], [k]: v };
    if (k === "ordered_quantity" || k === "unit_cost") items[i].subtotal = items[i].ordered_quantity * items[i].unit_cost;
    return { ...f, items };
  });

  const openAutoROP = (p) => {
    setForm({ ...EMPTY_PO, supplier_id: p.supplier_id, supplier_name: p.supplier_name, order_date: dStr(0), expected_delivery_date: dStr(p.lead_time_days), triggered_by: "Auto-ROP", items: [{ product_name: p.name, sku: p.sku, ordered_quantity: p.reorder_quantity, received_quantity: 0, unit_cost: p.cost_price, subtotal: p.reorder_quantity * p.cost_price }] });
    setModal("create");
  };

  const totalAmount = form.items.reduce((s, i) => s + (i.subtotal || 0), 0);

  const savePO = (status) => {
    if (!form.supplier_id) return alert("Pilih supplier");
    if (!form.items.length) return alert("Tambah minimal 1 item");
    setPos(ps => [{ ...form, id: `PO${Date.now()}`, po_number: genPONumber(), status, total_amount: totalAmount, actual_delivery_date: null, is_late: false, approved_by: "" }, ...ps]);
    setModal(null);
    setForm({ ...EMPTY_PO });
  };

  const sf = (k) => (e) => setForm(x => ({ ...x, [k]: e.target.value }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
        <StatCard icon={FileText}     label="Total PO"          value={counts.total}              color="primary" small />
        <StatCard icon={Clock}        label="Menunggu Approval" value={counts.waiting}            color="warning" small />
        <StatCard icon={CheckCircle}  label="Disetujui"         value={counts.approved}           color="accent"  small />
        <StatCard icon={Truck}        label="Selesai Diterima"  value={counts.done}               color="success" small />
        <StatCard icon={DollarSign}   label="Total Nilai PO"    value={fmtShort(counts.value)}    color="primary" small />
      </div>

      {/* Auto-ROP Banner */}
      {belowROP.length > 0 && (
        <div style={{ background: "#fff5f5", border: "1px solid #fecaca", borderRadius: 10, padding: "14px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Zap size={16} style={{ color: "var(--danger)" }} />
            <span style={{ fontWeight: 700, fontSize: 13, color: "var(--danger)" }}>Auto-ROP Alert: {belowROP.length} produk memerlukan reorder segera!</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {belowROP.map(p => (
              <button key={p.id} className="btn" style={{ background: "var(--danger-light)", color: "var(--danger)", fontSize: 12, padding: "5px 12px" }} onClick={() => openAutoROP(p)}>
                <Plus size={12} />{p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", borderBottom: "1px solid var(--border)" }}>
          <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
            <input placeholder="Cari no. PO / supplier..." style={{ paddingLeft: 32 }} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select style={{ width: 180 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            {["Draft", "Menunggu Approval", "Disetujui", "Dikirim", "Diterima", "Dibatalkan"].map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => { setForm({ ...EMPTY_PO }); setModal("create"); }}>
            <Plus size={15} />Buat PO Baru
          </button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr><th>No. PO</th><th>Supplier</th><th>Tgl Pesan</th><th>Est. Tiba</th><th>Total</th><th>Pemicu</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {sorted.map(po => (
                <tr key={po.id}>
                  <td><span className="mono" style={{ fontWeight: 600, fontSize: 12 }}>{po.po_number}</span></td>
                  <td style={{ fontSize: 13 }}>{po.supplier_name}</td>
                  <td style={{ fontSize: 13, color: "var(--muted)" }}>{fmtDate(po.order_date)}</td>
                  <td style={{ fontSize: 13, color: "var(--muted)" }}>{fmtDate(po.expected_delivery_date)}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(po.total_amount)}</td>
                  <td>
                    <span className="badge" style={{ background: po.triggered_by === "Auto-ROP" ? "var(--primary-light)" : "var(--muted-light)", color: po.triggered_by === "Auto-ROP" ? "var(--primary)" : "var(--muted)" }}>
                      {po.triggered_by}
                    </span>
                  </td>
                  <td><StatusBadge status={po.status} /></td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "5px 7px" }} onClick={() => setDetailPO(po)}><Eye size={13} /></button>
                      {po.status === "Draft" && <button className="btn btn-ghost" style={{ padding: "5px 7px", color: "var(--primary)" }} onClick={() => updateStatus(po.id, "Menunggu Approval")}><Send size={13} /></button>}
                      {po.status === "Menunggu Approval" && <>
                        <button className="btn btn-ghost" style={{ padding: "5px 7px", color: "var(--success)" }} onClick={() => updateStatus(po.id, "Disetujui")}><Check size={13} /></button>
                        <button className="btn btn-ghost" style={{ padding: "5px 7px", color: "var(--danger)" }} onClick={() => updateStatus(po.id, "Dibatalkan")}><X size={13} /></button>
                      </>}
                      {po.status === "Disetujui" && <button className="btn btn-ghost" style={{ padding: "5px 7px", color: "var(--accent)" }} onClick={() => updateStatus(po.id, "Dikirim")}><Truck size={13} /></button>}
                      {po.status === "Dikirim" && <button className="btn btn-ghost" style={{ padding: "5px 7px", color: "var(--success)" }} onClick={() => updateStatus(po.id, "Diterima")}><Check size={13} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
              {sorted.length === 0 && <tr><td colSpan={8} style={{ textAlign: "center", color: "var(--muted)", padding: 32 }}>Tidak ada PO</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create PO Modal */}
      {modal === "create" && (
        <Modal title="Buat Purchase Order" onClose={() => setModal(null)} large>
          {form.triggered_by === "Auto-ROP" && (
            <div style={{ background: "var(--primary-light)", borderRadius: 8, padding: "8px 12px", marginBottom: 16 }}>
              <span className="badge" style={{ background: "var(--primary)", color: "#fff" }}>Auto-ROP</span>
              <span style={{ fontSize: 12, marginLeft: 8, color: "var(--primary)" }}>PO dibuat otomatis dari sistem reorder point</span>
            </div>
          )}
          <Grid2>
            <FormGroup label="Supplier *">
              <select value={form.supplier_id} onChange={e => { const s = suppliers.find(x => x.id === e.target.value); setForm(f => ({ ...f, supplier_id: e.target.value, supplier_name: s?.name || "" })); }}>
                <option value="">-- Pilih Supplier --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Tanggal Pesan"><input type="date" value={form.order_date} onChange={sf("order_date")} /></FormGroup>
            <FormGroup label="Est. Tiba"><input type="date" value={form.expected_delivery_date} onChange={sf("expected_delivery_date")} /></FormGroup>
            <FormGroup label="Catatan"><input value={form.notes} onChange={sf("notes")} /></FormGroup>
          </Grid2>

          <div style={{ marginTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <label style={{ marginBottom: 0 }}>Item Pesanan</label>
              <button className="btn btn-outline" style={{ padding: "5px 12px", fontSize: 12 }} onClick={addItem}><Plus size={12} />Tambah Item</button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr><th>Nama Produk</th><th>SKU</th><th>Qty</th><th>Harga Satuan</th><th>Subtotal</th><th></th></tr></thead>
                <tbody>
                  {form.items.map((item, i) => (
                    <tr key={i}>
                      <td><input value={item.product_name} onChange={e => updateItem(i, "product_name", e.target.value)} style={{ minWidth: 120 }} /></td>
                      <td><input className="mono" value={item.sku} onChange={e => updateItem(i, "sku", e.target.value)} style={{ width: 90 }} /></td>
                      <td><input type="number" value={item.ordered_quantity} onChange={e => updateItem(i, "ordered_quantity", +e.target.value)} style={{ width: 70 }} /></td>
                      <td><input type="number" value={item.unit_cost} onChange={e => updateItem(i, "unit_cost", +e.target.value)} style={{ width: 100 }} /></td>
                      <td style={{ fontWeight: 600 }}>{fmt(item.subtotal)}</td>
                      <td><button className="btn btn-ghost" style={{ padding: 4, color: "var(--danger)" }} onClick={() => removeItem(i)}><X size={13} /></button></td>
                    </tr>
                  ))}
                  {form.items.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", fontSize: 13 }}>Belum ada item</td></tr>}
                </tbody>
              </table>
            </div>
            {form.items.length > 0 && <div style={{ textAlign: "right", padding: "10px 14px", fontWeight: 700, fontSize: 15 }}>Total: {fmt(totalAmount)}</div>}
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Batal</button>
            <button className="btn btn-ghost" style={{ border: "1.5px solid var(--border)" }} onClick={() => savePO("Draft")}><FileText size={14} />Simpan Draft</button>
            <button className="btn btn-primary" onClick={() => savePO("Menunggu Approval")}><Send size={14} />Kirim ke Approval</button>
          </div>
        </Modal>
      )}

      {/* Detail PO Modal */}
      {detailPO && (
        <Modal title={`Detail PO — ${detailPO.po_number}`} onClose={() => setDetailPO(null)} large>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {[["Supplier", detailPO.supplier_name], ["Tgl Pesan", fmtDate(detailPO.order_date)], ["Est. Tiba", fmtDate(detailPO.expected_delivery_date)], ["Tgl Diterima", fmtDate(detailPO.actual_delivery_date)]].map(([k, v]) => (
              <div key={k} style={{ padding: "10px 14px", background: "var(--muted-light)", borderRadius: 8 }}>
                <p style={{ margin: 0, fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>{k}</p>
                <p style={{ margin: "4px 0 0", fontWeight: 600, fontSize: 13 }}>{v}</p>
              </div>
            ))}
          </div>
          <table>
            <thead><tr><th>Produk</th><th>SKU</th><th>Qty Pesan</th><th>Qty Terima</th><th>Harga</th><th>Subtotal</th></tr></thead>
            <tbody>
              {detailPO.items.map((item, i) => (
                <tr key={i}>
                  <td>{item.product_name}</td>
                  <td className="mono" style={{ fontSize: 12 }}>{item.sku}</td>
                  <td>{item.ordered_quantity}</td>
                  <td>{item.received_quantity}</td>
                  <td>{fmt(item.unit_cost)}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ textAlign: "right", padding: "12px 14px", fontWeight: 700, fontSize: 15, borderTop: "2px solid var(--border)", marginTop: 4 }}>Total: {fmt(detailPO.total_amount)}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <StatusBadge status={detailPO.status} />
              <span className="badge" style={{ background: detailPO.triggered_by === "Auto-ROP" ? "var(--primary-light)" : "var(--muted-light)", color: detailPO.triggered_by === "Auto-ROP" ? "var(--primary)" : "var(--muted)" }}>{detailPO.triggered_by}</span>
            </div>
            {detailPO.notes && <span style={{ fontSize: 12, color: "var(--muted)" }}>📝 {detailPO.notes}</span>}
          </div>
        </Modal>
      )}
    </div>
  );
}
