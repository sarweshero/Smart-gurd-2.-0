import { useEffect, useRef, useState } from "react";
import mock from "../data/mock.json";
import { HBars, LineChart, Legend, COLORS } from "./charts";
import { LEVEL_COLOR, scenarioById } from "../lib/format";
import { useStore } from "../store";

/* Press-and-hold SOS button (1.5 s) – prevents accidental presses; also works with the keyboard. */
export function HoldButton({ onComplete, seconds = 1.5, label = "SOS", sub = "hold to send", disabled }) {
  const [p, setP] = useState(0);
  const raf = useRef(0); const t0 = useRef(0);
  const stop = () => { cancelAnimationFrame(raf.current); setP(0); };
  const loop = () => {
    const v = (performance.now() - t0.current) / (seconds * 1000);
    if (v >= 1) { setP(0); onComplete(); return; }
    setP(v); raf.current = requestAnimationFrame(loop);
  };
  const start = () => { if (disabled) return; t0.current = performance.now(); raf.current = requestAnimationFrame(loop); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const C = 2 * Math.PI * 92;
  return (
    <button className="sos-btn" disabled={disabled} aria-label="Press and hold to send an SOS"
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}>
      <svg className="sos-ring" viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true">
        <circle cx="100" cy="100" r="92" fill="none" stroke="#fecaca" strokeWidth="6" opacity=".35" />
        <circle cx="100" cy="100" r="92" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray={C} strokeDashoffset={C * (1 - p)} strokeLinecap="round" transform="rotate(-90 100 100)" />
      </svg>
      {label}<small>{sub}</small>
    </button>
  );
}

/* Score timeline with the two thresholds (uses the thresholds currently set by the Admin). */
export function ScoreChart({ points, h = 240, full }) {
  const { state } = useStore();
  const { low, high } = state.config;
  const series = [];
  if (full) series.push({ name: "Scenario preview", color: "#cbd5e1", dashed: true, points: full.map((s, i) => ({ x: i + 1, y: s })) });
  series.push({ name: "Risk score", color: COLORS.GREEN, dots: true, dotColor: (p) => (p.y >= high ? LEVEL_COLOR.HIGH : p.y >= low ? LEVEL_COLOR["CHECK-IN"] : LEVEL_COLOR.LOW), points: points.map((s, i) => ({ x: i + 1, y: s })) });
  return (
    <>
      <LineChart series={series} xmin={1} xmax={12} xticks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]} ymin={0} ymax={1} h={h} xlabel="Tick (1 tick = 10 s of the 2-minute window)" ylabel="Calibrated risk score"
        hlines={[{ y: high, color: LEVEL_COLOR.HIGH, label: `τ_high ${high}` }, { y: low, color: LEVEL_COLOR["CHECK-IN"], label: `τ_low ${low}` }]} area />
      <Legend items={[{ name: "LOW", color: LEVEL_COLOR.LOW }, { name: "CHECK-IN", color: LEVEL_COLOR["CHECK-IN"] }, { name: "HIGH", color: LEVEL_COLOR.HIGH }]} />
    </>
  );
}

/* “Why this alert?” – occlusion-style contributions per feature group. */
export function ExplainBars({ contributions, score }) {
  if (!contributions?.length) return <p className="muted small">No explanation available.</p>;
  const top = [...contributions].sort((a, b) => b.weight - a.weight);
  return (
    <div className="stack gap-s">
      <HBars rows={top.map((c) => ({ label: c.group, value: c.weight }))} max={0.6} fmt={(v) => v.toFixed(2)} labelWidth={150} color="#7c3aed" />
      <p className="small muted" style={{ margin: 0 }}>
        {score != null ? `Score ${score.toFixed(2)}. ` : ""}Each bar shows how much the score drops when that feature group is replaced with training medians (group occlusion, a simple stand-in for SHAP).
      </p>
    </div>
  );
}

export function scenarioScores(id) { return scenarioById(id).ticks.map((t) => t.score); }
export function peakOf(id) { return Math.max(...scenarioScores(id)); }
export { mock };
