export function FormGroup({ label: lbl, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label>{lbl}</label>
      {children}
    </div>
  );
}

export function Grid2({ children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      {children}
    </div>
  );
}
