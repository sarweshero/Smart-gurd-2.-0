import mock from "../data/mock.json";
import { LEVEL_COLOR } from "../lib/format";

const GREEN = "#0f766e", AMBER = "#d97706", RED = "#dc2626", SLATE = "#94a3b8", BLUE = "#2563eb", PURPLE = "#7c3aed";
export const COLORS = { GREEN, AMBER, RED, SLATE, BLUE, PURPLE };

/* Horizontal bars: rows = [{label, value, sd?, note?, color?}] */
export function HBars({ rows, max, min = 0, fmt = (v) => v.toFixed(3), labelWidth = 170, color = GREEN, highlight }) {
  const hi = max ?? Math.max(...rows.map((r) => r.value + (r.sd || 0))) * 1.05;
  return (
    <div className="hbars">
      {rows.map((r) => {
        const w = Math.max(0, ((r.value - min) / (hi - min)) * 100);
        const sw = r.sd ? (r.sd / (hi - min)) * 100 : 0;
        return (
          <div className="hbar-row" key={r.label} title={r.note || ""}>
            <div className="hbar-label" style={{ width: labelWidth }}>{r.label}</div>
            <div className="hbar-track">
              <div className="hbar-fill" style={{ width: `${w}%`, background: r.color || (highlight && highlight(r) ? GREEN : color) }} />
              {r.sd ? <div className="hbar-err" style={{ left: `${w - sw}%`, width: `${sw * 2}%` }} /> : null}
            </div>
            <div className="hbar-val">{fmt(r.value)}{r.sd ? <small> ±{r.sd}</small> : null}</div>
          </div>
        );
      })}
    </div>
  );
}

/* Stacked 100% bars: rows = [{label, parts:[{value,color,name}]}] */
export function StackedBars({ rows, labelWidth = 200 }) {
  return (
    <div className="hbars">
      {rows.map((r) => (
        <div className="hbar-row" key={r.label}>
          <div className="hbar-label" style={{ width: labelWidth }}>{r.label}</div>
          <div className="hbar-track stacked">
            {r.parts.map((p) => (
              <div key={p.name} className="seg" style={{ width: `${p.value}%`, background: p.color }} title={`${p.name}: ${p.value}%`}>
                {p.value >= 9 ? `${p.value.toFixed(p.value % 1 ? 1 : 0)}%` : ""}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* Line chart. series = [{name,color,points:[{x,y}],dashed?}], hlines = [{y,color,label}] */
export function LineChart({ series, hlines = [], xmin, xmax, ymin = 0, ymax = 1, w = 640, h = 260, xlabel, ylabel, xticks, yticks = 5, area, marker }) {
  const pad = { l: 44, r: 14, t: 12, b: 36 };
  const allX = series.flatMap((s) => s.points.map((p) => p.x));
  const x0 = xmin ?? Math.min(...allX), x1 = xmax ?? Math.max(...allX);
  const sx = (x) => pad.l + ((x - x0) / (x1 - x0 || 1)) * (w - pad.l - pad.r);
  const sy = (y) => h - pad.b - ((y - ymin) / (ymax - ymin || 1)) * (h - pad.t - pad.b);
  const ticks = Array.from({ length: yticks + 1 }, (_, i) => ymin + ((ymax - ymin) * i) / yticks);
  const xt = xticks || allX.filter((v, i, a) => a.indexOf(v) === i);
  return (
    <svg className="chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={ylabel || "chart"}>
      {ticks.map((t) => (
        <g key={t}><line x1={pad.l} x2={w - pad.r} y1={sy(t)} y2={sy(t)} stroke="#e2e8f0" /><text x={pad.l - 6} y={sy(t) + 4} textAnchor="end" className="axis">{t.toFixed(ymax <= 1 ? 1 : 0)}</text></g>
      ))}
      {xt.map((t) => <text key={t} x={sx(t)} y={h - pad.b + 16} textAnchor="middle" className="axis">{t}</text>)}
      {xlabel && <text x={(pad.l + w - pad.r) / 2} y={h - 4} textAnchor="middle" className="axis">{xlabel}</text>}
      {ylabel && <text transform={`translate(11 ${(pad.t + h - pad.b) / 2}) rotate(-90)`} textAnchor="middle" className="axis">{ylabel}</text>}
      {hlines.map((l) => (
        <g key={l.label}><line x1={pad.l} x2={w - pad.r} y1={sy(l.y)} y2={sy(l.y)} stroke={l.color} strokeDasharray="5 4" strokeWidth="1.4" />
          <text x={w - pad.r - 2} y={sy(l.y) - 4} textAnchor="end" className="axis" fill={l.color}>{l.label}</text></g>
      ))}
      {series.map((s) => {
        if (!s.points.length) return null;
        const d = s.points.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(" ");
        return (
          <g key={s.name}>
            {area && <path d={`${d} L${sx(s.points.at(-1).x)} ${sy(ymin)} L${sx(s.points[0].x)} ${sy(ymin)}Z`} fill={s.color} opacity="0.1" />}
            <path d={d} fill="none" stroke={s.color} strokeWidth="2.2" strokeDasharray={s.dashed ? "6 4" : undefined} strokeLinejoin="round" />
            {s.dots && s.points.map((p) => <circle key={p.x} cx={sx(p.x)} cy={sy(p.y)} r="3.2" fill={s.dotColor ? s.dotColor(p) : s.color} />)}
          </g>
        );
      })}
      {marker != null && <line x1={sx(marker)} x2={sx(marker)} y1={pad.t} y2={h - pad.b} stroke="#0f172a" strokeOpacity=".35" strokeDasharray="2 3" />}
    </svg>
  );
}

export function Legend({ items }) {
  return <div className="legend">{items.map((i) => <span key={i.name}><i style={{ background: i.color }} />{i.name}</span>)}</div>;
}

/* Column chart: data = [{label,value,color?,stack?:[{value,color}]}] */
export function Columns({ data, h = 180, color = GREEN, max }) {
  const hi = max ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="columns" style={{ height: h }}>
      {data.map((d) => (
        <div key={d.label} className="col">
          <div className="col-val">{d.value}</div>
          <div className="col-bar" style={{ height: `${(d.value / hi) * (h - 44)}px` }}>
            {d.stack ? d.stack.map((s, i) => <i key={i} style={{ flex: s.value, background: s.color }} />) : <i style={{ flex: 1, background: d.color || color }} />}
          </div>
          <div className="col-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export function Donut({ parts, size = 140, label, sub }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const R = 52, C = 2 * Math.PI * R; let off = 0;
  return (
    <div className="donut-wrap">
      <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={label}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="#e2e8f0" strokeWidth="18" />
        {parts.map((p) => {
          const len = (p.value / total) * C; const el = <circle key={p.name} cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />; off += len; return el;
        })}
        <text x="70" y="68" textAnchor="middle" className="donut-n">{label}</text>
        <text x="70" y="86" textAnchor="middle" className="axis">{sub}</text>
      </svg>
      <Legend items={parts.map((p) => ({ name: `${p.name} (${p.value})`, color: p.color }))} />
    </div>
  );
}

/* Semicircle gauge for the risk score */
export function Gauge({ score, low, high, level }) {
  const R = 80, cx = 100, cy = 100;
  const pt = (v) => { const a = Math.PI * (1 - v); return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; };
  const arc = (a, b, color) => { const [x1, y1] = pt(a), [x2, y2] = pt(b); return <path d={`M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`} stroke={color} strokeWidth="16" fill="none" />; };
  const [nx, ny] = pt(Math.min(1, Math.max(0, score)));
  return (
    <svg viewBox="0 0 200 122" className="gauge" role="img" aria-label={`Risk score ${score.toFixed(2)}`}>
      {arc(0, low, "#86efac")}{arc(low, high, "#fcd34d")}{arc(high, 1, "#fca5a5")}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="7" fill="#0f172a" />
      <text x={cx} y={cy + 18} textAnchor="middle" className="gauge-n" fill={LEVEL_COLOR[level]}>{score.toFixed(2)}</text>
    </svg>
  );
}

/* Demo street map. trail = [{x,y}], showUsual draws the usual route */
export function MapView({ trail = [], current, showUsual = true, height = 300, label = "Demo map" }) {
  const cur = current || trail.at(-1);
  const poly = (pts) => pts.map((p) => `${p.x},${p.y}`).join(" ");
  const lastScore = trail.at(-1)?.score;
  const dotColor = lastScore == null ? GREEN : lastScore >= 0.34 ? RED : lastScore >= 0.29 ? AMBER : GREEN;
  return (
    <div className="map" style={{ height }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
        <rect width="100" height="100" fill="#eef4f1" />
        {[10, 25, 40, 55, 70, 85].map((v) => <line key={"h" + v} x1="0" x2="100" y1={v} y2={v} stroke="#fff" strokeWidth="2.4" />)}
        {[12, 30, 48, 66, 84].map((v) => <line key={"v" + v} y1="0" y2="100" x1={v} x2={v} stroke="#fff" strokeWidth="2.4" />)}
        <path d="M0 92 C 25 80, 40 96, 62 88 S 92 96 100 84 L100 100 L0 100Z" fill="#cfe7f2" />
        <rect x="60" y="6" width="14" height="10" rx="2" fill="#d6ebd3" /><rect x="4" y="30" width="12" height="12" rx="2" fill="#d6ebd3" />
        {showUsual && <polyline points={poly(mock.usualRoute)} fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2.5" />}
        {trail.length > 1 && <polyline points={poly(trail)} fill="none" stroke={dotColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
        <g><circle cx={mock.home.x} cy={mock.home.y} r="3" fill="#fff" stroke="#0f172a" strokeWidth=".8" /><text x={mock.home.x} y={mock.home.y - 4.5} textAnchor="middle" fontSize="3.4" fill="#334155">Home</text></g>
        <g><circle cx={mock.work.x} cy={mock.work.y} r="3" fill="#fff" stroke="#0f172a" strokeWidth=".8" /><text x={mock.work.x} y={mock.work.y - 4.5} textAnchor="middle" fontSize="3.4" fill="#334155">College</text></g>
        {cur && (<g><circle cx={cur.x} cy={cur.y} r="6" fill={dotColor} opacity=".22"><animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" /></circle><circle cx={cur.x} cy={cur.y} r="2.6" fill={dotColor} stroke="#fff" strokeWidth=".8" /></g>)}
      </svg>
      <span className="map-tag">{label} · no map tiles offline</span>
    </div>
  );
}

export function Spark({ values, color = GREEN, w = 110, h = 30 }) {
  const max = Math.max(...values, 0.0001); const min = Math.min(...values, 0);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 4) - 2}`).join(" ");
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}><polyline points={pts} fill="none" stroke={color} strokeWidth="2" /></svg>;
}

/* Alert state machine diagram (paper Fig. 2) */
export function StateMachine({ active }) {
  const box = (id, x, y, w, t, sub, c) => (
    <g key={id}>
      <rect x={x} y={y} width={w} height="52" rx="12" fill={active === id ? c : "#fff"} stroke={c} strokeWidth="2" />
      <text x={x + w / 2} y={y + 23} textAnchor="middle" className="sm-t" fill={active === id ? "#fff" : "#0f172a"}>{t}</text>
      <text x={x + w / 2} y={y + 40} textAnchor="middle" className="sm-s" fill={active === id ? "#fff" : "#475569"}>{sub}</text>
    </g>
  );
  const arrow = (x1, y1, x2, y2, label, lx, ly, dash) => (
    <g key={label}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="1.6" markerEnd="url(#arr)" strokeDasharray={dash ? "4 3" : undefined} /><text x={lx} y={ly} textAnchor="middle" className="sm-s">{label}</text></g>
  );
  return (
    <svg viewBox="0 0 640 250" className="chart" role="img" aria-label="Two-stage alert state machine">
      <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#64748b" /></marker></defs>
      {box("LOW", 20, 100, 130, "MONITORING", "score < τ_low", GREEN)}
      {box("CHECK-IN", 255, 30, 140, "CHECK-IN", "τ_low ≤ p < τ_high · 15 s", AMBER)}
      {box("HIGH", 255, 170, 140, "HIGH", "p ≥ τ_high · 5 s", RED)}
      {box("SOS", 490, 100, 130, "SOS SENT", "contacts notified", "#7f1d1d")}
      {arrow(150, 118, 255, 62, "elevated", 190, 80)}
      {arrow(150, 134, 255, 190, "high risk", 190, 176)}
      {arrow(395, 62, 490, 112, "timeout", 455, 76)}
      {arrow(395, 196, 490, 140, "timeout", 455, 184)}
      {arrow(255, 48, 100, 100, "cancel", 150, 52, true)}
      {arrow(255, 206, 100, 152, "cancel", 150, 200, true)}
      <text x="320" y="130" textAnchor="middle" className="sm-s">Manual SOS works in every state →</text>
    </svg>
  );
}
