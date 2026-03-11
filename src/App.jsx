import { useState } from "react";

import { Sidebar, Topbar } from "./Layout";
import Dashboard   from "./pages/Dashboard";
import Sales       from "./pages/Sales";
import Inventori   from "./pages/Inventori";
import Forecast    from "./pages/Forecast";
import Procurement from "./pages/Procurement";
import Supplier    from "./pages/Supplier";

import { initProducts, initSuppliers, initPOs, initMovements } from "./utils/data";

export default function App() {
  const [page, setPage]           = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [products,  setProducts]  = useState(initProducts);
  const [suppliers, setSuppliers] = useState(initSuppliers);
  const [pos,       setPos]       = useState(initPOs);
  const movements = initMovements;

  const criticalCount = products.filter(p => p.current_stock <= p.safety_stock).length;
  const sideW = collapsed ? 64 : 240;

  const renderPage = () => {
    switch (page) {
      case "dashboard":   return <Dashboard   products={products} pos={pos} />;
      case "sales":       return <Sales       products={products} setProducts={setProducts} />;
      case "inventori":   return <Inventori   products={products} setProducts={setProducts} suppliers={suppliers} />;
      case "forecast":    return <Forecast    products={products} movements={movements} />;
      case "procurement": return <Procurement pos={pos} setPos={setPos} suppliers={suppliers} products={products} />;
      case "supplier":    return <Supplier    suppliers={suppliers} setSuppliers={setSuppliers} />;
      default: return null;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar
        page={page} setPage={setPage}
        collapsed={collapsed} setCollapsed={setCollapsed}
        mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}
      />

      <div
        className="main-content"
        style={{ flex: 1, marginLeft: 0, display: "flex", flexDirection: "column", minWidth: 0 }}
      >
        <Topbar
          page={page}
          mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}
          notifCount={criticalCount}
        />
        <main style={{ flex: 1, padding: 24, overflow: "auto" }}>
          {renderPage()}
        </main>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .main-content {
            margin-left: ${sideW}px !important;
            transition: margin-left .25s;
          }
        }
      `}</style>
    </div>
  );
}
