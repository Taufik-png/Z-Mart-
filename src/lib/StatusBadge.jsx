import { STATUS_COLORS } from "../utils/helpers";

export default function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || { bg: "#f1f5f9", color: "#64748b" };
  return (
    <span className="badge" style={{ background: c.bg, color: c.color }}>
      {status}
    </span>
  );
}
