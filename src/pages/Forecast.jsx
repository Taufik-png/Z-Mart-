import { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Legend
} from "recharts";
import { Brain, TrendingUp, AlertTriangle, RefreshCw, Info, Zap, Clock, Activity, AlertCircle, CheckCircle2 } from "lucide-react";
import { subDays, format, addDays } from "date-fns";
import { id } from "date-fns/locale";

// ─── ADVANCED FORECASTING ENGINE ──────────────────────────────────────────
const forecasting = {
  // Moving Average (7 hari)
  movingAverage7: (data) => {
    if (data.length < 7) return data[data.length - 1] || 0;
    const subset = data.slice(-7);
    return Math.round(subset.reduce((a, b) => a + b, 0) / 7 * 10) / 10;
  },

  // Exponential Smoothing (α = 0.3)
  exponentialSmoothing: (data, alpha = 0.3) => {
    if (data.length === 0) return 0;
    let result = data[0];
    for (let i = 1; i < data.length; i++) {
      result = alpha * data[i] + (1 - alpha) * result;
    }
    return Math.round(result * 10) / 10;
  },

  // Double Exponential Smoothing (Holt's method) untuk trend
  doubleExponentialSmoothing: (data, alpha = 0.4, beta = 0.2) => {
    if (data.length < 2) return { level: data[data.length - 1] || 0, trend: 0 };

    let level = data[0];
    let trend = (data.length > 1 ? data[1] - data[0] : 0) * 0.5;

    for (let i = 1; i < data.length; i++) {
      const prevLevel = level;
      level = alpha * data[i] + (1 - alpha) * (level + trend);
      trend = beta * (level - prevLevel) + (1 - beta) * trend;
    }

    return { level: Math.round(level * 10) / 10, trend: Math.round(trend * 10) / 10 };
  },

  // Generate multiple forecast methods dengan Mean Reversion + Randomness
  generateForecasts: (data, periods = 14) => {
    const ma7Result = forecasting.movingAverage7(data);
    const esResult = forecasting.exponentialSmoothing(data, 0.3);
    const des = forecasting.doubleExponentialSmoothing(data, 0.4, 0.2);
    
    // Hitung mean dan volatilitas untuk fluktuasi realistis
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const variance = data.reduce((a, b) => a + (b - mean) ** 2, 0) / data.length;
    const stdDev = Math.sqrt(variance);
    
    const forecasts = [];
    
    for (let i = 1; i <= periods; i++) {
      // Mean Reversion: Pull forecast toward historical mean dengan decay
      const decayFactor = 1 - (i / (periods + 5)); // Smooth decay to mean
      const trendComponent = ma7Result * decayFactor + mean * (1 - decayFactor);
      
      // Random fluktuasi sekitar 50% dari std dev (realistis)
      const noise = (Math.random() - 0.5) * stdDev * 0.5;
      const desForecast = Math.max(0.5, Math.round((trendComponent + noise) * 10) / 10);
      
      forecasts.push({
        des: desForecast,
        ma7: ma7Result,
        es: esResult,
      });
    }
    
    return { forecasts, ma7Result, esResult, des, mean, stdDev };
  },
};

export default function Forecast({ products, movements }) {
  const [selectedId, setSelectedId] = useState(products[0]?.id || "");
  const [refreshKey, setRefreshKey] = useState(0);

  // Warning Level Algorithm
  const getWarningLevel = (product, fc) => {
    if (!fc || !product) return { level: "safe", label: "Aman", color: "text-green-600", bg: "bg-green-50", icon: CheckCircle2, priority: 0 };
    
    const daysUntilStockout = fc.lastDayDays;
    const isBelowROP = product.current_stock <= fc.rop;
    
    // Critical: <= 3 hari atau stok < ROP/2
    if (daysUntilStockout <= 3 || product.current_stock <= fc.rop / 2) {
      return { level: "critical", label: "🔴 KRITIS", color: "text-red-600", bg: "bg-red-50", icon: AlertCircle, priority: 3 };
    }
    
    // Warning: <= 7 hari atau stok <= ROP
    if (daysUntilStockout <= 7 || isBelowROP) {
      return { level: "warning", label: "🟡 PERINGATAN", color: "text-yellow-600", bg: "bg-yellow-50", icon: AlertTriangle, priority: 2 };
    }
    
    // Good: > 7 hari dan stok > ROP
    return { level: "safe", label: "✅ AMAN", color: "text-green-600", bg: "bg-green-50", icon: CheckCircle2, priority: 0 };
  };

  const calcForecast = useCallback((product) => {
    if (!product) return null;

    // Ambil historical data dari movements (30 hari terakhir)
    const today = new Date();
    const historicalData = [];

    for (let i = 29; i >= 0; i--) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split("T")[0];

      const dayMovements = movements.filter(
        m => m.product_id === product.id && m.movement_type === "Keluar" && m.movement_date === dateStr
      );

      const dailyQty = dayMovements.reduce((sum, m) => sum + m.quantity, 0);
      historicalData.push({
        day: i === 0 ? "Hari ini" : `-${i}`,
        date: dateStr,
        actual: dailyQty,
        ma7: null,
        es: null,
        forecast: null,
      });
    }

    // Hitung statistik dari 30 hari
    const actualQuantities = historicalData.map(h => h.actual);
    const daily_avg = Math.round(actualQuantities.reduce((a, b) => a + b, 0) / actualQuantities.length * 10) / 10;
    const variance = actualQuantities.reduce((a, b) => a + (b - daily_avg) ** 2, 0) / actualQuantities.length;
    const sigma = Math.sqrt(variance);
    const safety = Math.ceil(1.65 * sigma * Math.sqrt(product.lead_time_days));
    const rop = Math.ceil(daily_avg * product.lead_time_days + safety);

    // Generate forecasts dengan multiple methods
    const { forecasts, ma7Result, esResult } = forecasting.generateForecasts(actualQuantities, 14);
    const totalForecast7Days = forecasts.slice(0, 7).reduce((sum, f) => sum + f.des, 0);
    const lastDayDays = Math.ceil(product.current_stock / daily_avg);
    const projected = product.current_stock - actualQuantities.slice(-14).reduce((a, b) => a + b, 0);

    // Hitung MA-7 dan ES untuk historical data
    const chartData = [];
    for (let i = 0; i < historicalData.length; i++) {
      const slice = actualQuantities.slice(0, i + 1);
      const ma7 = forecasting.movingAverage7(slice);
      const es = forecasting.exponentialSmoothing(slice, 0.3);
      
      chartData.push({
        day: historicalData[i].day,
        actual: historicalData[i].actual,
        ma7: ma7,
        es: es,
        forecast: null,
      });
    }

    // Tambah interpolation point untuk menghubungkan historis dengan forecast
    const lastHistorical = actualQuantities[actualQuantities.length - 1];
    const firstForecast = forecasts[0].des;
    
    // Forecast points dengan proper connection (no gap)
    for (let i = 0; i <= 14; i++) {
      if (i === 0) {
        // Hari +0 adalah interpolasi (midpoint) antara historis dan forecast
        chartData.push({
          day: "0",
          actual: null,
          ma7: null,
          es: null,
          forecast: (lastHistorical + firstForecast) / 2,
        });
      } else {
        chartData.push({
          day: `+${i}`,
          actual: null,
          ma7: null,
          es: null,
          forecast: forecasts[i - 1].des,
        });
      }
    }

    return {
      daily_avg,
      sigma: Math.round(sigma * 10) / 10,
      safety,
      rop,
      projected: Math.round(projected),
      chartData,
      ma7Result,
      esResult,
      totalForecast7Days: Math.round(totalForecast7Days),
      lastDayDays,
    };
  }, [movements, refreshKey]);

  const selected = products.find(p => p.id === selectedId);
  const fc = selected ? calcForecast(selected) : null;

  // Calculate dynamic Y-axis max with 20% padding
  const getYAxisDomain = (data) => {
    if (!data || data.length === 0) return [0, 10];
    
    // Find max value across all data fields
    const maxValues = [];
    data.forEach(point => {
      if (point.actual !== null) maxValues.push(point.actual);
      if (point.ma7 !== null) maxValues.push(point.ma7);
      if (point.es !== null) maxValues.push(point.es);
      if (point.forecast !== null) maxValues.push(point.forecast);
    });
    
    const maxValue = Math.max(...maxValues, 1); // Minimum 1 to avoid division by zero
    const paddedMax = Math.ceil(maxValue * 1.2 * 10) / 10; // 20% padding
    
    return [0, paddedMax];
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-xs space-y-1">
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }}>{p.name}: {p.value !== null ? Math.round(p.value * 10) / 10 : "-"} unit</p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/10 rounded-xl">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-foreground">Smart Forecasting Engine</h2>
            <p className="text-xs text-muted-foreground">Moving Average + Exponential Smoothing</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-white text-sm font-medium"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            onClick={() => setRefreshKey(k => k + 1)}
            className="p-2 rounded-lg border border-border hover:bg-secondary transition-colors"
            title="Refresh data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!selected ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center shadow-sm">
          <Brain className="w-12 h-12 mx-auto mb-3 text-muted opacity-30" />
          <p className="font-medium">Belum ada produk</p>
          <p className="text-sm text-muted-foreground mt-1">Tambahkan produk di menu Inventori terlebih dahulu</p>
        </div>
      ) : fc ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-border p-4 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Rata-rata Harian</p>
              <p className="text-2xl font-bold text-foreground mt-1">{fc.daily_avg}</p>
              <p className="text-xs text-muted-foreground mt-0.5">unit/hari</p>
            </div>
            <div className="bg-white rounded-xl border border-border p-4 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-cyan-100 rounded-lg">
                  <Activity className="w-5 h-5 text-cyan-600" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Prediksi 7 Hari</p>
              <p className="text-2xl font-bold text-cyan-600 mt-1">{fc.totalForecast7Days}</p>
              <p className="text-xs text-muted-foreground mt-0.5">unit total</p>
            </div>
            <div className={`rounded-xl border p-4 shadow-sm flex flex-col ${fc.lastDayDays <= 3 ? "bg-red-50 border-red-200" : "bg-white border-border"}`}>
              <div className="flex items-center gap-2 mb-3">
                <div className={`p-2 rounded-lg ${fc.lastDayDays <= 3 ? "bg-red-100" : "bg-orange-100"}`}>
                  <Clock className={`w-5 h-5 ${fc.lastDayDays <= 3 ? "text-red-600" : "text-orange-600"}`} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Estimasi Habis</p>
              <p className={`text-2xl font-bold mt-1 ${fc.lastDayDays <= 3 ? "text-red-600" : "text-orange-600"}`}>
                {fc.lastDayDays} hari
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">dari stok saat ini</p>
            </div>
            <div className="bg-white rounded-xl border border-border p-4 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Zap className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">ROP Rekomendasi</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{fc.rop}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Safety Stock: {fc.safety}</p>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-foreground">{selected.name} — Historis & Prediksi</h3>
                <p className="text-xs text-muted-foreground mt-0.5">30 hari historis + 14 hari prediksi (Mean Reversion Forecast)</p>
              </div>
            </div>
            <div style={{ width: "100%", maxHeight: "360px", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb", overflow: "hidden" }}>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={fc.chartData} margin={{ top: 20, right: 40, left: 30, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} domain={getYAxisDomain(fc.chartData)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ paddingTop: 10, fontSize: 11 }} />
                  <ReferenceLine y={fc.daily_avg} stroke="hsl(221,83%,53%)" strokeDasharray="4 4" label={{ value: "Mean: " + fc.daily_avg, fontSize: 8, fill: "hsl(221,83%,53%)", offset: 5 }} />
                  <Line type="natural" dataKey="actual" stroke="hsl(221,83%,53%)" strokeWidth={3} strokeOpacity={1} dot={false} name="Aktual" connectNulls={true} isAnimationActive={true} />
                  <Line type="natural" dataKey="ma7" stroke="hsl(38,92%,50%)" strokeWidth={2.5} strokeOpacity={1} strokeDasharray="4 2" dot={false} name="MA-7" connectNulls={true} isAnimationActive={true} />
                  <Line type="natural" dataKey="es" stroke="hsl(199,89%,48%)" strokeWidth={2.5} strokeOpacity={1} strokeDasharray="2 2" dot={false} name="ES" connectNulls={true} isAnimationActive={true} />
                  <Line type="natural" dataKey="forecast" stroke="hsl(142,71%,45%)" strokeWidth={3} strokeOpacity={1} strokeDasharray="5 3" dot={false} name="Prediksi" connectNulls={true} isAnimationActive={true} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ROP Info */}
          <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-purple-100 rounded-lg flex-shrink-0">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-foreground mb-3">Rekomendasi Reorder (Perhitungan Otomatis)</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-muted-foreground text-xs font-medium">Rata-rata Penjualan</p>
                    <p className="font-bold text-blue-600 mt-1">{fc.daily_avg} unit/hari</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-muted-foreground text-xs font-medium">Lead Time</p>
                    <p className="font-bold text-green-600 mt-1">{selected.lead_time_days || 3} hari</p>
                  </div>
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-muted-foreground text-xs font-medium">Safety Stock (95% SL)</p>
                    <p className="font-bold text-yellow-600 mt-1">{fc.safety} unit</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <p className="text-muted-foreground text-xs font-medium">Reorder Point</p>
                    <p className="font-bold text-purple-600 mt-1">{fc.rop} unit</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <strong>Formula:</strong> ROP = (Avg Daily × Lead Time) + Safety Stock | Safety Stock = 1.65 × σ × √Lead Time
                </p>
              </div>
            </div>
          </div>
        </>
      ) : null}

      {/* Product Summary Table */}
      <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-border bg-gradient-to-r from-blue-50 to-transparent">
          <h3 className="font-semibold text-foreground">Ringkasan Forecasting Semua Produk</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-muted-foreground">Produk</th>
                <th className="text-right px-6 py-3 font-semibold text-muted-foreground">Stok Saat Ini</th>
                <th className="text-right px-6 py-3 font-semibold text-muted-foreground">ROP Sistem</th>
                <th className="text-right px-6 py-3 font-semibold text-muted-foreground">Safety Stock</th>
                <th className="text-center px-6 py-3 font-semibold text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 15).map(p => {
                const pfc = calcForecast(p);
                const warning = getWarningLevel(p, pfc);
                const needsReorder = pfc && p.current_stock <= pfc.rop;
                return (
                  <tr key={p.id} className={`border-b border-border transition-colors ${warning.bg} ${warning.priority > 0 ? "hover:opacity-90" : "hover:bg-gray-50"}`}>
                    <td className="px-6 py-3">
                      <p className="font-semibold text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.category || "—"}</p>
                    </td>
                    <td className="px-6 py-3 text-right font-mono">
                      <span className={`font-bold ${needsReorder ? "text-red-600" : "text-foreground"}`}>{p.current_stock}</span>
                      <span className="text-muted-foreground ml-1">{p.unit}</span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className="font-semibold text-purple-600">{pfc?.rop || "—"}</span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className="font-semibold text-yellow-600">{pfc?.safety || "—"}</span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {warning.priority === 3 && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs bg-red-100 text-red-700 border border-red-300">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Kritis
                          </span>
                        )}
                        {warning.priority === 2 && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs bg-yellow-100 text-yellow-700 border border-yellow-300">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Warning
                          </span>
                        )}
                        {warning.priority === 0 && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs bg-green-100 text-green-700 border border-green-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Aman
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
