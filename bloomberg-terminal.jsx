import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

// ── Color Palette ──
const C = {
  bg: "#0a0a0a",
  panel: "#111111",
  panelAlt: "#0d0d0d",
  border: "#1a1a1a",
  borderHi: "#2a2a2a",
  amber: "#ff8c00",
  amberDim: "#cc7000",
  amberMuted: "#8a5500",
  green: "#00c853",
  greenDim: "#00a344",
  red: "#ff1744",
  redDim: "#cc1236",
  blue: "#448aff",
  cyan: "#00e5ff",
  white: "#e0e0e0",
  muted: "#666666",
  mutedLight: "#888888",
  yellow: "#ffd600",
};

// ── Fake Data Generators ──
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max));
const pick = (arr) => arr[randInt(0, arr.length)];

const INDICES = [
  { sym: "SPX", name: "S&P 500", price: 5892.34, chg: 23.41, pct: 0.40 },
  { sym: "INDU", name: "DOW JONES", price: 43821.67, chg: -45.22, pct: -0.10 },
  { sym: "CCMP", name: "NASDAQ", price: 19234.56, chg: 112.33, pct: 0.59 },
  { sym: "RTY", name: "RUSSELL 2K", price: 2187.44, chg: -8.91, pct: -0.41 },
  { sym: "SXXP", name: "STOXX 600", price: 523.11, chg: 2.87, pct: 0.55 },
  { sym: "NKY", name: "NIKKEI 225", price: 38912.00, chg: 234.50, pct: 0.61 },
  { sym: "HSI", name: "HANG SENG", price: 19823.45, chg: -112.33, pct: -0.56 },
  { sym: "SHCOMP", name: "SHANGHAI", price: 3198.77, chg: 12.44, pct: 0.39 },
];

const COMMODITIES = [
  { sym: "CL1", name: "WTI CRUDE", price: 78.34, chg: 1.22, pct: 1.58 },
  { sym: "CO1", name: "BRENT", price: 82.11, chg: 0.98, pct: 1.21 },
  { sym: "GC1", name: "GOLD", price: 2934.50, chg: 18.30, pct: 0.63 },
  { sym: "SI1", name: "SILVER", price: 32.87, chg: -0.12, pct: -0.36 },
  { sym: "HG1", name: "COPPER", price: 4.23, chg: 0.05, pct: 1.20 },
  { sym: "NG1", name: "NAT GAS", price: 2.89, chg: -0.08, pct: -2.69 },
];

const FX = [
  { sym: "EUR/USD", price: 1.0823, chg: 0.0012, pct: 0.11 },
  { sym: "GBP/USD", price: 1.2634, chg: -0.0023, pct: -0.18 },
  { sym: "USD/JPY", price: 149.87, chg: 0.34, pct: 0.23 },
  { sym: "USD/CHF", price: 0.8812, chg: -0.0008, pct: -0.09 },
  { sym: "AUD/USD", price: 0.6534, chg: 0.0034, pct: 0.52 },
  { sym: "USD/CAD", price: 1.3612, chg: 0.0019, pct: 0.14 },
];

const WATCHLIST = [
  { sym: "AAPL", name: "APPLE INC", price: 234.56, chg: 2.34, pct: 1.01, vol: "52.3M", mktCap: "3.58T", pe: 31.2, hi52: 248.12, lo52: 164.08 },
  { sym: "MSFT", name: "MICROSOFT", price: 428.91, chg: -1.23, pct: -0.29, vol: "18.7M", mktCap: "3.19T", pe: 36.8, hi52: 445.23, lo52: 362.90 },
  { sym: "NVDA", name: "NVIDIA", price: 878.34, chg: 15.67, pct: 1.82, vol: "41.2M", mktCap: "2.16T", pe: 65.4, hi52: 974.94, lo52: 473.20 },
  { sym: "GOOGL", name: "ALPHABET", price: 178.23, chg: 0.89, pct: 0.50, vol: "22.1M", mktCap: "2.21T", pe: 24.1, hi52: 191.75, lo52: 130.67 },
  { sym: "AMZN", name: "AMAZON", price: 198.45, chg: 3.12, pct: 1.60, vol: "34.8M", mktCap: "2.06T", pe: 58.9, hi52: 201.20, lo52: 151.61 },
  { sym: "META", name: "META PLATFORMS", price: 567.89, chg: -4.56, pct: -0.80, vol: "14.3M", mktCap: "1.44T", pe: 28.3, hi52: 602.95, lo52: 390.42 },
  { sym: "TSLA", name: "TESLA INC", price: 245.67, chg: 8.91, pct: 3.76, vol: "78.9M", mktCap: "781B", pe: 72.1, hi52: 299.29, lo52: 138.80 },
  { sym: "BRK/B", name: "BERKSHIRE B", price: 412.34, chg: 1.23, pct: 0.30, vol: "3.2M", mktCap: "891B", pe: 9.8, hi52: 439.70, lo52: 344.72 },
  { sym: "JPM", name: "JPMORGAN", price: 198.56, chg: -0.67, pct: -0.34, vol: "8.9M", mktCap: "571B", pe: 11.9, hi52: 218.33, lo52: 170.76 },
  { sym: "V", name: "VISA INC", price: 289.12, chg: 1.78, pct: 0.62, vol: "6.1M", mktCap: "588B", pe: 31.5, hi52: 304.45, lo52: 252.70 },
];

const NEWS = [
  { time: "14:32", src: "BBG", hl: "Fed Officials Signal Rate Cuts Likely in Q2 as Inflation Cools", tag: "MACRO" },
  { time: "14:28", src: "RTRS", hl: "NVIDIA Announces Next-Gen Blackwell Ultra GPU Architecture", tag: "TECH" },
  { time: "14:25", src: "BBG", hl: "Treasury 10Y Yield Falls Below 4.0% for First Time Since Sept", tag: "RATES" },
  { time: "14:21", src: "DJ", hl: "Oil Prices Surge on OPEC+ Extended Production Cuts Through Q3", tag: "CMDTY" },
  { time: "14:18", src: "BBG", hl: "Apple in Advanced Talks to Acquire AI Startup for $2.8B", tag: "M&A" },
  { time: "14:15", src: "RTRS", hl: "China PMI Rebounds to 52.1, Manufacturing Expansion Accelerates", tag: "ECON" },
  { time: "14:11", src: "BBG", hl: "Goldman Sachs Raises S&P 500 Year-End Target to 6,200", tag: "STRAT" },
  { time: "14:08", src: "FT", hl: "ECB Minutes Reveal Split on Pace of Rate Reductions", tag: "CBANK" },
  { time: "14:04", src: "DJ", hl: "Tesla Deliveries Beat Estimates, Cybertruck Production Ramps", tag: "AUTO" },
  { time: "14:01", src: "BBG", hl: "US Housing Starts Jump 8.2% in February, Exceeding Forecasts", tag: "ECON" },
  { time: "13:58", src: "RTRS", hl: "Bitcoin Breaks $95,000 as ETF Inflows Hit Record Weekly High", tag: "CRYPTO" },
  { time: "13:54", src: "BBG", hl: "Microsoft Azure Revenue Growth Reaccelerates to 33% YoY", tag: "CLOUD" },
];

function genChartData(n, base, vol) {
  let pts = [];
  let p = base;
  for (let i = 0; i < n; i++) {
    p += rand(-vol, vol);
    pts.push({ t: i, v: +p.toFixed(2), vol: randInt(50, 200) });
  }
  return pts;
}

function genIntradayData() {
  let pts = [];
  let p = 5870;
  for (let i = 0; i < 390; i++) {
    p += rand(-3, 3.1);
    const h = 9 + Math.floor(i / 60);
    const m = 30 + (i % 60);
    const hh = h > 12 ? h - 12 : h;
    pts.push({ t: `${hh}:${String(m % 60).padStart(2, "0")}`, v: +p.toFixed(2), vol: randInt(20, 180) });
  }
  return pts;
}

// ── Styles ──
const styles = {
  root: {
    background: C.bg,
    color: C.white,
    fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', 'JetBrains Mono', 'Consolas', monospace",
    fontSize: 11,
    height: "100vh",
    width: "100vw",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    userSelect: "none",
    letterSpacing: "0.02em",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "2px 8px",
    background: "#050505",
    borderBottom: `1px solid ${C.border}`,
    height: 24,
    flexShrink: 0,
  },
  topBarLeft: { display: "flex", alignItems: "center", gap: 12 },
  topBarRight: { display: "flex", alignItems: "center", gap: 16 },
  logo: { color: C.amber, fontWeight: 700, fontSize: 13, letterSpacing: "0.15em" },
  cmdInput: {
    background: "#1a1a1a",
    border: `1px solid ${C.borderHi}`,
    color: C.amber,
    fontSize: 11,
    padding: "1px 8px",
    width: 320,
    outline: "none",
    fontFamily: "inherit",
    height: 18,
  },
  main: {
    flex: 1,
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gridTemplateRows: "1fr 1fr",
    gap: 1,
    background: C.border,
    overflow: "hidden",
  },
  panel: {
    background: C.panel,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  panelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "3px 8px",
    background: "#0d0d0d",
    borderBottom: `1px solid ${C.border}`,
    flexShrink: 0,
  },
  panelTitle: { color: C.amber, fontWeight: 700, fontSize: 11, letterSpacing: "0.1em" },
  panelBody: { flex: 1, overflow: "auto", padding: 0 },
  statusBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1px 8px",
    background: "#050505",
    borderTop: `1px solid ${C.border}`,
    height: 20,
    flexShrink: 0,
  },
  tabBar: {
    display: "flex",
    gap: 0,
    borderBottom: `1px solid ${C.border}`,
    flexShrink: 0,
  },
  tab: (active) => ({
    padding: "3px 12px",
    cursor: "pointer",
    color: active ? C.amber : C.muted,
    background: active ? "#1a1a1a" : "transparent",
    borderRight: `1px solid ${C.border}`,
    borderBottom: active ? `2px solid ${C.amber}` : "2px solid transparent",
    fontSize: 10,
    fontWeight: active ? 700 : 400,
    letterSpacing: "0.08em",
  }),
  tableRow: (i) => ({
    display: "flex",
    alignItems: "center",
    padding: "2px 8px",
    background: i % 2 === 0 ? "transparent" : "#0d0d0d",
    borderBottom: `1px solid #141414`,
    cursor: "pointer",
    transition: "background 0.1s",
  }),
};

const scrollbarCSS = `
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: #0a0a0a; }
  ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
  ::-webkit-scrollbar-thumb:hover { background: #3a3a3a; }
  * { scrollbar-width: thin; scrollbar-color: #2a2a2a #0a0a0a; }
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap');
`;

// ── Tiny Components ──
const Chg = ({ v, pct }) => {
  const c = v >= 0 ? C.green : C.red;
  const arrow = v >= 0 ? "▲" : "▼";
  return (
    <span style={{ color: c, fontWeight: 600 }}>
      {arrow} {Math.abs(v).toFixed(2)}{" "}
      <span style={{ color: c, opacity: 0.8 }}>({(v >= 0 ? "+" : "") + pct.toFixed(2)}%)</span>
    </span>
  );
};

const Tag = ({ children, color = C.amber }) => (
  <span style={{
    background: color + "18",
    color,
    padding: "0 4px",
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: "0.06em",
    borderRadius: 1,
  }}>{children}</span>
);

const MiniSpark = ({ data, color, w = 60, h = 16 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    {data.length > 1 && (() => {
      const min = Math.min(...data);
      const max = Math.max(...data);
      const range = max - min || 1;
      const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
      return <polyline points={pts} fill="none" stroke={color} strokeWidth={1} />;
    })()}
  </svg>
);

// ── Panels ──

function MarketOverview({ selected, onSelect }) {
  const [tab, setTab] = useState("INDICES");
  const data = tab === "INDICES" ? INDICES : tab === "CMDTY" ? COMMODITIES : FX;
  const [sparks] = useState(() => {
    const m = {};
    [...INDICES, ...COMMODITIES, ...FX].forEach(d => {
      m[d.sym] = Array.from({ length: 20 }, (_, i) => d.price + rand(-d.price * 0.01, d.price * 0.01));
    });
    return m;
  });

  return (
    <div style={styles.panel}>
      <div style={styles.panelHeader}>
        <span style={styles.panelTitle}>MARKET OVERVIEW</span>
        <span style={{ color: C.muted, fontSize: 9 }}>LIVE</span>
      </div>
      <div style={styles.tabBar}>
        {["INDICES", "CMDTY", "FX"].map(t => (
          <div key={t} style={styles.tab(tab === t)} onClick={() => setTab(t)}>{t}</div>
        ))}
      </div>
      <div style={styles.panelBody}>
        {/* Header */}
        <div style={{ display: "flex", padding: "3px 8px", borderBottom: `1px solid ${C.border}`, color: C.muted, fontSize: 9 }}>
          <span style={{ flex: "0 0 70px" }}>SYMBOL</span>
          <span style={{ flex: 1 }}>NAME</span>
          <span style={{ flex: "0 0 90px", textAlign: "right" }}>LAST</span>
          <span style={{ flex: "0 0 70px", textAlign: "right" }}>SPARK</span>
          <span style={{ flex: "0 0 140px", textAlign: "right" }}>CHG</span>
        </div>
        {data.map((d, i) => (
          <div
            key={d.sym}
            style={{
              ...styles.tableRow(i),
              background: selected === d.sym ? C.amber + "15" : i % 2 === 0 ? "transparent" : "#0d0d0d",
              borderLeft: selected === d.sym ? `2px solid ${C.amber}` : "2px solid transparent",
            }}
            onClick={() => onSelect(d.sym)}
          >
            <span style={{ flex: "0 0 70px", color: C.amber, fontWeight: 600 }}>{d.sym}</span>
            <span style={{ flex: 1, color: C.mutedLight, fontSize: 10 }}>{d.name}</span>
            <span style={{ flex: "0 0 90px", textAlign: "right", color: C.white, fontWeight: 500 }}>
              {d.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
            <span style={{ flex: "0 0 70px", textAlign: "right" }}>
              <MiniSpark data={sparks[d.sym]} color={d.chg >= 0 ? C.green : C.red} />
            </span>
            <span style={{ flex: "0 0 140px", textAlign: "right" }}>
              <Chg v={d.chg} pct={d.pct} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartPanel() {
  const [period, setPeriod] = useState("1D");
  const [chartType, setChartType] = useState("AREA");
  const [data] = useState(() => ({
    "1D": genIntradayData(),
    "5D": genChartData(100, 5850, 8),
    "1M": genChartData(30, 5700, 25),
    "3M": genChartData(90, 5500, 30),
    "1Y": genChartData(252, 4800, 35),
    "5Y": genChartData(1260, 3400, 40),
  }));

  const d = data[period];
  const first = d[0].v;
  const last = d[d.length - 1].v;
  const chg = last - first;
  const pct = (chg / first) * 100;
  const hi = Math.max(...d.map(p => p.v));
  const lo = Math.min(...d.map(p => p.v));
  const color = chg >= 0 ? C.green : C.red;

  return (
    <div style={styles.panel}>
      <div style={styles.panelHeader}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={styles.panelTitle}>SPX INDEX</span>
          <span style={{ color: C.white, fontWeight: 600, fontSize: 13 }}>{last.toFixed(2)}</span>
          <Chg v={chg} pct={pct} />
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {["AREA", "LINE", "BAR"].map(t => (
            <span key={t} style={{
              ...styles.tab(chartType === t),
              fontSize: 9,
              padding: "1px 6px",
            }} onClick={() => setChartType(t)}>{t}</span>
          ))}
        </div>
      </div>
      <div style={styles.tabBar}>
        {["1D", "5D", "1M", "3M", "1Y", "5Y"].map(p => (
          <div key={p} style={styles.tab(period === p)} onClick={() => setPeriod(p)}>{p}</div>
        ))}
      </div>
      <div style={{ flex: 1, padding: "4px 4px 0 0" }}>
        <ResponsiveContainer width="100%" height="70%">
          {chartType === "BAR" ? (
            <BarChart data={d}>
              <XAxis dataKey="t" hide />
              <YAxis domain={["auto", "auto"]} hide />
              <Tooltip
                contentStyle={{ background: "#1a1a1a", border: `1px solid ${C.borderHi}`, fontSize: 10, fontFamily: "inherit" }}
                labelStyle={{ color: C.amber }}
                itemStyle={{ color: C.white }}
              />
              <Bar dataKey="vol" fill={C.amber + "60"} />
            </BarChart>
          ) : chartType === "LINE" ? (
            <LineChart data={d}>
              <XAxis dataKey="t" tick={{ fill: C.muted, fontSize: 9 }} interval={Math.floor(d.length / 6)} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis domain={["auto", "auto"]} tick={{ fill: C.muted, fontSize: 9 }} axisLine={false} tickLine={false} width={55} />
              <ReferenceLine y={first} stroke={C.muted} strokeDasharray="3 3" />
              <Tooltip
                contentStyle={{ background: "#1a1a1a", border: `1px solid ${C.borderHi}`, fontSize: 10, fontFamily: "inherit" }}
                labelStyle={{ color: C.amber }}
              />
              <Line type="monotone" dataKey="v" stroke={color} dot={false} strokeWidth={1.5} />
            </LineChart>
          ) : (
            <AreaChart data={d}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" tick={{ fill: C.muted, fontSize: 9 }} interval={Math.floor(d.length / 6)} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis domain={["auto", "auto"]} tick={{ fill: C.muted, fontSize: 9 }} axisLine={false} tickLine={false} width={55} />
              <ReferenceLine y={first} stroke={C.muted} strokeDasharray="3 3" />
              <Tooltip
                contentStyle={{ background: "#1a1a1a", border: `1px solid ${C.borderHi}`, fontSize: 10, fontFamily: "inherit" }}
                labelStyle={{ color: C.amber }}
              />
              <Area type="monotone" dataKey="v" stroke={color} fill="url(#areaGrad)" strokeWidth={1.5} />
            </AreaChart>
          )}
        </ResponsiveContainer>
        {/* Volume bar section */}
        <ResponsiveContainer width="100%" height="25%">
          <BarChart data={d}>
            <XAxis dataKey="t" hide />
            <YAxis hide />
            <Bar dataKey="vol" fill={C.amber + "30"} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Stats bar */}
      <div style={{
        display: "flex",
        justifyContent: "space-around",
        padding: "4px 8px",
        borderTop: `1px solid ${C.border}`,
        fontSize: 9,
        flexShrink: 0,
      }}>
        {[
          ["OPEN", first.toFixed(2)],
          ["HIGH", hi.toFixed(2)],
          ["LOW", lo.toFixed(2)],
          ["CLOSE", last.toFixed(2)],
          ["RANGE", (hi - lo).toFixed(2)],
        ].map(([l, v]) => (
          <span key={l}>
            <span style={{ color: C.muted }}>{l} </span>
            <span style={{ color: C.white }}>{v}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function WatchlistPanel() {
  const [sort, setSort] = useState({ key: "sym", dir: 1 });
  const [selected, setSelected] = useState(null);

  const sorted = [...WATCHLIST].sort((a, b) => {
    const va = a[sort.key], vb = b[sort.key];
    if (typeof va === "string") return va.localeCompare(vb) * sort.dir;
    return (va - vb) * sort.dir;
  });

  const onSort = (key) => setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 }));
  const SortInd = ({ k }) => sort.key === k ? <span style={{ color: C.amber }}>{sort.dir > 0 ? "▲" : "▼"}</span> : null;

  const cols = [
    { key: "sym", label: "TICKER", w: 60, align: "left" },
    { key: "name", label: "NAME", w: null, flex: 1, align: "left" },
    { key: "price", label: "LAST", w: 75, align: "right" },
    { key: "chg", label: "CHG", w: 60, align: "right" },
    { key: "pct", label: "%CHG", w: 55, align: "right" },
    { key: "vol", label: "VOLUME", w: 60, align: "right" },
    { key: "mktCap", label: "MCAP", w: 50, align: "right" },
    { key: "pe", label: "P/E", w: 40, align: "right" },
  ];

  return (
    <div style={styles.panel}>
      <div style={styles.panelHeader}>
        <span style={styles.panelTitle}>WATCHLIST</span>
        <span style={{ color: C.muted, fontSize: 9 }}>{WATCHLIST.length} SECURITIES</span>
      </div>
      <div style={styles.panelBody}>
        <div style={{ display: "flex", padding: "3px 8px", borderBottom: `1px solid ${C.border}`, color: C.muted, fontSize: 9 }}>
          {cols.map(c => (
            <span
              key={c.key}
              style={{
                flex: c.flex || `0 0 ${c.w}px`,
                textAlign: c.align,
                cursor: "pointer",
              }}
              onClick={() => onSort(c.key)}
            >
              {c.label} <SortInd k={c.key} />
            </span>
          ))}
        </div>
        {sorted.map((d, i) => (
          <div
            key={d.sym}
            style={{
              ...styles.tableRow(i),
              background: selected === d.sym ? C.amber + "15" : i % 2 === 0 ? "transparent" : "#0d0d0d",
              borderLeft: selected === d.sym ? `2px solid ${C.amber}` : "2px solid transparent",
              fontSize: 10,
            }}
            onClick={() => setSelected(d.sym)}
          >
            <span style={{ flex: "0 0 60px", color: C.amber, fontWeight: 600 }}>{d.sym}</span>
            <span style={{ flex: 1, color: C.mutedLight }}>{d.name}</span>
            <span style={{ flex: "0 0 75px", textAlign: "right", color: C.white, fontWeight: 500 }}>
              {d.price.toFixed(2)}
            </span>
            <span style={{ flex: "0 0 60px", textAlign: "right", color: d.chg >= 0 ? C.green : C.red, fontWeight: 500 }}>
              {d.chg >= 0 ? "+" : ""}{d.chg.toFixed(2)}
            </span>
            <span style={{ flex: "0 0 55px", textAlign: "right", color: d.pct >= 0 ? C.green : C.red }}>
              {d.pct >= 0 ? "+" : ""}{d.pct.toFixed(2)}%
            </span>
            <span style={{ flex: "0 0 60px", textAlign: "right", color: C.mutedLight }}>{d.vol}</span>
            <span style={{ flex: "0 0 50px", textAlign: "right", color: C.mutedLight }}>{d.mktCap}</span>
            <span style={{ flex: "0 0 40px", textAlign: "right", color: C.mutedLight }}>{d.pe}</span>
          </div>
        ))}
        {/* Detail strip for selected */}
        {selected && (() => {
          const s = WATCHLIST.find(w => w.sym === selected);
          return s && (
            <div style={{
              padding: "6px 8px",
              borderTop: `1px solid ${C.amber}30`,
              background: C.amber + "08",
              display: "flex",
              gap: 16,
              fontSize: 9,
            }}>
              <span><span style={{ color: C.muted }}>52W HI </span><span style={{ color: C.green }}>{s.hi52}</span></span>
              <span><span style={{ color: C.muted }}>52W LO </span><span style={{ color: C.red }}>{s.lo52}</span></span>
              <span><span style={{ color: C.muted }}>P/E </span><span style={{ color: C.white }}>{s.pe}</span></span>
              <span><span style={{ color: C.muted }}>MKT CAP </span><span style={{ color: C.white }}>{s.mktCap}</span></span>
              <span><span style={{ color: C.muted }}>VOL </span><span style={{ color: C.white }}>{s.vol}</span></span>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function NewsPanel() {
  const [filter, setFilter] = useState("ALL");
  const tags = ["ALL", "MACRO", "TECH", "CMDTY", "ECON", "M&A"];
  const filtered = filter === "ALL" ? NEWS : NEWS.filter(n => n.tag === filter);

  const tagColor = {
    MACRO: C.blue,
    TECH: C.cyan,
    CMDTY: C.yellow,
    ECON: C.green,
    "M&A": "#e040fb",
    RATES: C.amber,
    STRAT: "#ff6e40",
    CBANK: C.blue,
    AUTO: C.green,
    CRYPTO: C.yellow,
    CLOUD: C.cyan,
  };

  return (
    <div style={styles.panel}>
      <div style={styles.panelHeader}>
        <span style={styles.panelTitle}>NEWS & HEADLINES</span>
        <span style={{ color: C.muted, fontSize: 9 }}>TOP STORIES</span>
      </div>
      <div style={styles.tabBar}>
        {tags.map(t => (
          <div key={t} style={styles.tab(filter === t)} onClick={() => setFilter(t)}>{t}</div>
        ))}
      </div>
      <div style={styles.panelBody}>
        {filtered.map((n, i) => (
          <div
            key={i}
            style={{
              ...styles.tableRow(i),
              padding: "5px 8px",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <span style={{ flex: "0 0 38px", color: C.muted, fontSize: 10 }}>{n.time}</span>
            <Tag color={tagColor[n.tag] || C.amber}>{n.tag}</Tag>
            <span style={{ flex: "0 0 30px", color: C.amberMuted, fontSize: 9, fontWeight: 600 }}>{n.src}</span>
            <span style={{ flex: 1, color: C.white, lineHeight: "1.4", fontSize: 10.5 }}>{n.hl}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main App ──
export default function BloombergTerminal() {
  const [time, setTime] = useState(new Date());
  const [cmd, setCmd] = useState("");
  const [selected, setSelected] = useState("SPX");
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const t1 = setInterval(() => setTime(new Date()), 1000);
    const t2 = setInterval(() => setBlink(b => !b), 500);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, []);

  const fmt = (d) => d.toLocaleTimeString("en-US", { hour12: false });
  const fmtDate = (d) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  return (
    <div style={styles.root}>
      <style>{scrollbarCSS}</style>
      {/* Top Bar */}
      <div style={styles.topBar}>
        <div style={styles.topBarLeft}>
          <span style={styles.logo}>BLOOMBERG</span>
          <input
            style={styles.cmdInput}
            placeholder="Enter command or security..."
            value={cmd}
            onChange={e => setCmd(e.target.value)}
            onKeyDown={e => e.key === "Enter" && setCmd("")}
          />
          <span style={{ color: C.muted, fontSize: 9 }}>
            {blink ? "█" : " "}
          </span>
        </div>
        <div style={styles.topBarRight}>
          {["EQUITY", "FICC", "CMDTY", "CRNCY", "M&A", "NEWS"].map(fn => (
            <span key={fn} style={{ color: C.amberDim, fontSize: 9, cursor: "pointer", fontWeight: 500 }}>{fn}</span>
          ))}
          <span style={{ color: C.white, fontWeight: 600 }}>{fmt(time)}</span>
        </div>
      </div>

      {/* Ticker Ribbon */}
      <div style={{
        display: "flex",
        gap: 16,
        padding: "2px 8px",
        background: "#050505",
        borderBottom: `1px solid ${C.border}`,
        overflow: "hidden",
        flexShrink: 0,
        height: 18,
        alignItems: "center",
      }}>
        {[...INDICES.slice(0, 4), ...COMMODITIES.slice(0, 2), ...FX.slice(0, 2)].map(d => (
          <span key={d.sym} style={{ fontSize: 9, whiteSpace: "nowrap" }}>
            <span style={{ color: C.amberDim, fontWeight: 600 }}>{d.sym}</span>{" "}
            <span style={{ color: C.white }}>{d.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>{" "}
            <span style={{ color: d.chg >= 0 ? C.green : C.red }}>
              {d.chg >= 0 ? "+" : ""}{d.pct.toFixed(2)}%
            </span>
          </span>
        ))}
      </div>

      {/* Main Grid */}
      <div style={styles.main}>
        <MarketOverview selected={selected} onSelect={setSelected} />
        <ChartPanel />
        <WatchlistPanel />
        <NewsPanel />
      </div>

      {/* Status Bar */}
      <div style={styles.statusBar}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <span style={{ color: C.green, fontSize: 9 }}>● CONNECTED</span>
          <span style={{ color: C.muted, fontSize: 9 }}>MKTS: US OPEN</span>
          <span style={{ color: C.muted, fontSize: 9 }}>LATENCY: 2ms</span>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <span style={{ color: C.muted, fontSize: 9 }}>{fmtDate(time)}</span>
          <span style={{ color: C.muted, fontSize: 9 }}>NY: {fmt(time)}</span>
          <span style={{ color: C.muted, fontSize: 9 }}>LDN: {new Date(time.getTime() + 5 * 3600000).toLocaleTimeString("en-US", { hour12: false })}</span>
          <span style={{ color: C.muted, fontSize: 9 }}>TKY: {new Date(time.getTime() + 14 * 3600000).toLocaleTimeString("en-US", { hour12: false })}</span>
          <span style={{ color: C.amberMuted, fontSize: 9 }}>© BLOOMBERG L.P.</span>
        </div>
      </div>
    </div>
  );
}
