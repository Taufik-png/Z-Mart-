import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function StatCard({ icon: Icon, label, value, sub, color = "primary", trend, small }) {
  return (
    <div className="card animate-fade" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600, margin: 0 }}>{label}</p>
          <p style={{ fontSize: small ? 22 : 28, fontWeight: 800, margin: "4px 0 0", color: "var(--text)" }}>{value}</p>
          {sub && <p style={{ fontSize: 12, color: "var(--muted)", margin: "2px 0 0" }}>{sub}</p>}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: `var(--${color}-light, #dbeafe)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={22} style={{ color: `var(--${color}, #2563eb)` }} />
        </div>
      </div>
      {trend !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {trend >= 0
            ? <ArrowUpRight size={14} style={{ color: "var(--success)" }} />
            : <ArrowDownRight size={14} style={{ color: "var(--danger)" }} />
          }
          <span style={{ fontSize: 12, fontWeight: 600, color: trend >= 0 ? "var(--success)" : "var(--danger)" }}>
            {Math.abs(trend)}%
          </span>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>vs kemarin</span>
        </div>
      )}
    </div>
  );
}
