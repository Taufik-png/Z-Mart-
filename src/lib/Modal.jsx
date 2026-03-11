import { X } from "lucide-react";

export default function Modal({ title, onClose, children, large }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div
        className={`card modal ${large ? "modal-lg" : ""} animate-fade`}
        style={{ padding: 0, display: "flex", flexDirection: "column" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h3>
          <button className="btn btn-ghost" style={{ padding: "6px" }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: "24px", overflow: "auto", flex: 1 }} className="scrollbar-thin">{children}</div>
      </div>
    </div>
  );
}
