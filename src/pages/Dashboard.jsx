import { useMemo } from "react";
import { DollarSign, Package, AlertTriangle, Box } from "lucide-react";
import {
  LineChart, Line, PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid,
} from "recharts";

import { StatCard, StatusBadge } from "../lib";
import { fmt, fmtShort } from "../utils/helpers";
import { MOCK_SALES_14, PIE_COLORS } from "../utils/data";

export default function Dashboard({ products, pos }) {
  const active    = products.filter(p => p.is_active);
  const critical  = products.filter(p => p.current_stock <= p.safety_stock);
  const invValue  = products.reduce((s, p) => s + p.current_stock * p.cost_price, 0);
  const recentPOs = [...pos].sort((a, b) => new Date(b.order_date) - new Date(a.order_date)).slice(0, 5);

  const catDist = useMemo(() => {
    const m = {};
    products.forEach(p => { m[p.category] = (m[p.category] || 0) + p.current_stock; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [products]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        <StatCard icon={DollarSign} label="Penjualan Hari Ini" value="Rp 2.450.000" sub="10 transaksi" trend={12} color="primary" />
        <StatCard icon={Package}    label="Total Produk Aktif" value={active.length} sub={`dari ${products.length} total`} color="accent" />
        <StatCard icon={AlertTriangle} label="Stok Kritis" value={critical.length} sub="perlu reorder segera" trend={-3} color="danger" />
        <StatCard icon={Box}        label="Nilai Inventori" value={fmtShort(invValue)} sub="semua stok aktif" color="success" />
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700 }}>Tren Penjualan 14 Hari</h4>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MOCK_SALES_14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `${(v / 1e6).toFixed(1)}jt`} tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [fmt(v), "Penjualan"]} />
              <Line type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700 }}>Distribusi Stok per Kategori</h4>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={catDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {catDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alert & Recent PO */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>⚠ Alert Stok Kritis</h4>
            <span className="badge" style={{ background: "var(--danger-light)", color: "var(--danger)" }}>{critical.length} Produk</span>
          </div>
          {critical.length === 0
            ? <p style={{ color: "var(--muted)", fontSize: 14 }}>Semua stok aman ✓</p>
            : critical.map(p => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 13 }}>{p.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>SKU: {p.sku}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="badge" style={{ background: "var(--danger-light)", color: "var(--danger)" }}>{p.current_stock} {p.unit}</span>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--muted)" }}>Min: {p.safety_stock}</p>
                </div>
              </div>
            ))
          }
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h4 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700 }}>PO Terbaru</h4>
          {recentPOs.map(po => (
            <div key={po.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
              <div>
                <p className="mono" style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>{po.po_number}</p>
                <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>{po.supplier_name}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <StatusBadge status={po.status} />
                <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--muted)" }}>{fmt(po.total_amount)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
