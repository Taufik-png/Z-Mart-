import { getStockStatus } from "../utils/helpers";

export default function StockBadge({ p }) {
  const s = getStockStatus(p);
  const c = {
    kritis: ["var(--danger-light)",  "var(--danger)"],
    rendah: ["var(--warning-light)", "var(--warning)"],
    normal: ["var(--success-light)", "var(--success)"],
  }[s];
  return (
    <span className="badge" style={{ background: c[0], color: c[1] }}>
      {p.current_stock} {p.unit}
    </span>
  );
}
