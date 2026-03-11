import { Store, Bell, Menu, ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { NAV_ITEMS, PAGE_TITLES } from "./pages.config";

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
export function Sidebar({ page, setPage, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const sideStyle = {
    width: collapsed ? 64 : 240,
    background: "var(--sidebar)",
    color: "#fff",
    height: "100vh",
    position: "fixed",
    left: 0,
    top: 0,
    zIndex: 30,
    transition: "width .25s",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  };

  const content = (
    <div style={sideStyle} className="scrollbar-thin">
      {/* Logo */}
      <div style={{ padding: collapsed ? "16px 12px" : "20px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #1e293b", minHeight: 72 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Store size={18} color="#fff" />
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Z Mart</div>
            <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>SCM Hub</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 8px", overflow: "auto" }} className="scrollbar-thin">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const active = page === key;
          return (
            <button
              key={key}
              onClick={() => { setPage(key); setMobileOpen(false); }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 12,
                padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                marginBottom: 2, background: active ? "var(--primary)" : "transparent",
                color: active ? "#fff" : "#94a3b8", fontWeight: active ? 700 : 500,
                fontSize: 14, transition: "all .15s", textAlign: "left",
              }}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span style={{ whiteSpace: "nowrap" }}>{label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ padding: "12px 8px", borderTop: "1px solid #1e293b" }}>
        {!collapsed && (
          <button className="btn" style={{ width: "100%", background: "transparent", color: "#94a3b8", justifyContent: "flex-start", gap: 10 }}>
            <LogOut size={16} /><span style={{ fontSize: 13 }}>Keluar</span>
          </button>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="btn"
          style={{ width: "100%", background: "transparent", color: "#94a3b8", justifyContent: "center", marginTop: 4 }}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="desktop-sidebar">{content}</div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div className="overlay" style={{ zIndex: 35 }} onClick={() => setMobileOpen(false)} />
          <div style={{ ...sideStyle, width: 240, zIndex: 36 }} className="animate-slide scrollbar-thin">
            {content.props.children}
          </div>
        </>
      )}
    </>
  );
}

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
export function Topbar({ page, mobileOpen, setMobileOpen, notifCount }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 24px", height: 64, background: "var(--bg2)",
      borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 20,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          className="btn btn-ghost mobile-menu"
          style={{ padding: 8 }}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <Menu size={20} />
        </button>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "var(--text)" }}>
          {PAGE_TITLES[page]}
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button className="btn btn-ghost" style={{ padding: 8, position: "relative" }}>
          <Bell size={18} />
          {notifCount > 0 && (
            <span style={{ position: "absolute", top: 4, right: 4, width: 8, height: 8, borderRadius: "50%", background: "var(--danger)" }} />
          )}
        </button>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13 }}>
          ZM
        </div>
      </div>

      <style>{`@media(min-width:768px){.mobile-menu{display:none!important;}}`}</style>
    </div>
  );
}
