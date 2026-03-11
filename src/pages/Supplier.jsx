import { useState } from "react";
import { Plus, Edit2, Trash2, Check, BarChart2 } from "lucide-react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, Tooltip, ResponsiveContainer } from "recharts";

import { StatusBadge, Modal, FormGroup, Grid2 } from "../lib";
import { calcScore, PAYMENT_TERMS } from "../utils/helpers";

const EMPTY_SUPPLIER = {
  name: "", code: "", contact_person: "", phone: "", email: "", address: "",
  payment_terms: "COD", lead_time_days: 3, on_time_delivery_rate: 95,
  accuracy_rate: 95, total_orders: 0, total_late_orders: 0, status: "Aktif", categories: "",
};

const ScoreBar = ({ score }) => {
  const c = score >= 86 ? "var(--success)" : score >= 70 ? "var(--warning)" : "var(--danger)";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>Skor Kinerja</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: c }}>{score}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${score}%`, background: c }} />
      </div>
    </div>
  );
};

export default function Supplier({ suppliers, setSuppliers }) {
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState({ ...EMPTY_SUPPLIER });
  const [editId, setEditId]     = useState(null);
  const [scorecard, setScorecard] = useState(null);

  const sorted = [...suppliers].map(s => ({ ...s, scorecard_score: calcScore(s) })).sort((a, b) => b.scorecard_score - a.scorecard_score);
  const top3   = sorted.slice(0, 3);
  const medals = ["🥇", "🥈", "🥉"];

  const openAdd  = () => { setForm({ ...EMPTY_SUPPLIER }); setEditId(null); setModal("form"); };
  const openEdit = (s) => { setForm({ ...s }); setEditId(s.id); setModal("form"); };
  const handleDelete = (id) => { if (window.confirm("Hapus supplier ini?")) setSuppliers(ss => ss.filter(s => s.id !== id)); };

  const handleSave = () => {
    if (!form.name || !form.code) return alert("Nama dan kode wajib");
    const score = calcScore(form);
    if (!editId) {
      setSuppliers(ss => [...ss, { ...form, id: `S${Date.now()}`, scorecard_score: score }]);
    } else {
      setSuppliers(ss => ss.map(s => s.id === editId ? { ...form, id: editId, scorecard_score: score } : s));
    }
    setModal(null); setEditId(null);
  };

  const sf = (k) => (e) =>
    setForm(x => ({ ...x, [k]: k.includes("rate") || k === "lead_time_days" || k.includes("orders") ? +e.target.value : e.target.value }));

  const getRadarData = (s) => [
    { metric: "Ketepatan Waktu", value: s.on_time_delivery_rate },
    { metric: "Akurasi Qty",     value: s.accuracy_rate },
    { metric: "Lead Time",       value: Math.max(0, 100 - (s.lead_time_days - 1) * 10) },
    { metric: "Total Score",     value: calcScore(s) },
    { metric: "Reliabilitas",    value: s.total_orders > 0 ? Math.round((1 - s.total_late_orders / s.total_orders) * 100) : 100 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Top 3 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {top3.map((s, i) => (
          <div key={s.id} className="card animate-fade" style={{ padding: 20, borderTop: `3px solid ${i === 0 ? "#f59e0b" : i === 1 ? "#94a3b8" : "#b87333"}` }}>
            <div style={{ fontSize: 24 }}>{medals[i]}</div>
            <p style={{ margin: "6px 0 2px", fontWeight: 700, fontSize: 15 }}>{s.name}</p>
            <p style={{ margin: 0, fontSize: 11, color: "var(--muted)" }}>{s.code}</p>
            <div style={{ marginTop: 10 }}><ScoreBar score={s.scorecard_score} /></div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={15} />Tambah Supplier</button>
      </div>

      {/* Supplier Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {sorted.map(s => (
          <div key={s.id} className="card animate-fade" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14 }}>{s.name}</p>
                <p className="mono" style={{ margin: "2px 0 0", fontSize: 11, color: "var(--muted)" }}>{s.code}</p>
              </div>
              <StatusBadge status={s.status} />
            </div>
            <ScoreBar score={s.scorecard_score} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "14px 0" }}>
              {[["On-Time", `${s.on_time_delivery_rate}%`], ["Akurasi", `${s.accuracy_rate}%`], ["Lead Time", `${s.lead_time_days}h`], ["Total PO", s.total_orders]].map(([l, v]) => (
                <div key={l} style={{ padding: "8px 10px", background: "var(--muted-light)", borderRadius: 6 }}>
                  <p style={{ margin: 0, fontSize: 10, color: "var(--muted)", fontWeight: 600 }}>{l}</p>
                  <p style={{ margin: "2px 0 0", fontWeight: 700, fontSize: 13 }}>{v}</p>
                </div>
              ))}
            </div>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "var(--muted)" }}>📞 {s.phone}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-outline" style={{ flex: 1, justifyContent: "center", fontSize: 12, padding: "7px" }} onClick={() => setScorecard(s)}>
                <BarChart2 size={13} />Scorecard
              </button>
              <button className="btn btn-ghost" style={{ padding: "7px 10px" }} onClick={() => openEdit(s)}><Edit2 size={14} /></button>
              <button className="btn btn-ghost" style={{ padding: "7px 10px", color: "var(--danger)" }} onClick={() => handleDelete(s.id)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {modal === "form" && (
        <Modal title={editId ? "Edit Supplier" : "Tambah Supplier"} onClose={() => { setModal(null); setEditId(null); }} large>
          <Grid2>
            <FormGroup label="Nama Supplier *"><input value={form.name} onChange={sf("name")} /></FormGroup>
            <FormGroup label="Kode Supplier *"><input className="mono" value={form.code} onChange={sf("code")} /></FormGroup>
            <FormGroup label="Contact Person"><input value={form.contact_person} onChange={sf("contact_person")} /></FormGroup>
            <FormGroup label="Telepon"><input value={form.phone} onChange={sf("phone")} /></FormGroup>
            <FormGroup label="Email"><input type="email" value={form.email} onChange={sf("email")} /></FormGroup>
            <FormGroup label="Payment Terms">
              <select value={form.payment_terms} onChange={sf("payment_terms")}>
                {PAYMENT_TERMS.map(t => <option key={t}>{t}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Status">
              <select value={form.status} onChange={sf("status")}>
                <option>Aktif</option><option>Tidak Aktif</option><option>Blacklist</option>
              </select>
            </FormGroup>
            <FormGroup label="Lead Time (hari)"><input type="number" value={form.lead_time_days} onChange={sf("lead_time_days")} /></FormGroup>
          </Grid2>
          <FormGroup label="Alamat"><textarea value={form.address} onChange={sf("address")} rows={2} /></FormGroup>
          <h4 style={{ margin: "16px 0 12px", fontSize: 13, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Metrik Kinerja</h4>
          <Grid2>
            <FormGroup label="On-Time Delivery (%)"><input type="number" min="0" max="100" value={form.on_time_delivery_rate} onChange={sf("on_time_delivery_rate")} /></FormGroup>
            <FormGroup label="Akurasi Qty (%)"><input type="number" min="0" max="100" value={form.accuracy_rate} onChange={sf("accuracy_rate")} /></FormGroup>
            <FormGroup label="Total Orders"><input type="number" value={form.total_orders} onChange={sf("total_orders")} /></FormGroup>
            <FormGroup label="Total Terlambat"><input type="number" value={form.total_late_orders} onChange={sf("total_late_orders")} /></FormGroup>
          </Grid2>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <button className="btn btn-ghost" onClick={() => { setModal(null); setEditId(null); }}>Batal</button>
            <button className="btn btn-primary" onClick={handleSave}><Check size={15} />Simpan</button>
          </div>
        </Modal>
      )}

      {/* Scorecard Modal */}
      {scorecard && (
        <Modal title={`Scorecard — ${scorecard.name}`} onClose={() => setScorecard(null)} large>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 20 }}>
            <div style={{
              width: 100, height: 100, borderRadius: "50%",
              background: calcScore(scorecard) >= 86 ? "var(--success-light)" : calcScore(scorecard) >= 70 ? "var(--warning-light)" : "var(--danger-light)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              border: `3px solid ${calcScore(scorecard) >= 86 ? "var(--success)" : calcScore(scorecard) >= 70 ? "var(--warning)" : "var(--danger)"}`,
            }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: calcScore(scorecard) >= 86 ? "var(--success)" : calcScore(scorecard) >= 70 ? "var(--warning)" : "var(--danger)" }}>
                {calcScore(scorecard)}
              </span>
              <span style={{ fontSize: 10, color: "var(--muted)" }}>/ 100</span>
            </div>
            <p style={{ margin: "8px 0 0", fontWeight: 700, fontSize: 16 }}>{scorecard.name}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={getRadarData(scorecard)}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                <Radar dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                ["Ketepatan Waktu", `${scorecard.on_time_delivery_rate}%`],
                ["Akurasi Qty",     `${scorecard.accuracy_rate}%`],
                ["Lead Time",       `${scorecard.lead_time_days} hari`],
                ["Total Orders",    scorecard.total_orders],
                ["Terlambat",       scorecard.total_late_orders],
                ["Kontak",          scorecard.contact_person],
                ["Telepon",         scorecard.phone],
                ["Email",           scorecard.email],
              ].map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>{l}</span>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
