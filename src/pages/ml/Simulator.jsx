import { useMemo, useState } from "react";
import mock from "../../data/mock.json";
import { Card, PageHeader, Badge, Btn, Note, Stat, Segmented } from "../../components/ui";
import { LineChart, Legend, MapView, COLORS } from "../../components/charts";
import { ExplainBars } from "../../components/extra";
import { levelFor, LEVEL_COLOR } from "../../lib/format";
import { useStore } from "../../store";

function jitter(vals, amp, seed) {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  return vals.map((v) => Math.max(0, +(v + r() * amp).toFixed(3)));
}

export default function Simulator() {
  const { state } = useStore();
  const [id, setId] = useState("night_walk");
  const [seed, setSeed] = useState(0);
  const sc = mock.scenarios.find((s) => s.id === id);
  const noise = seed ? 1 : 0;
  const ser = useMemo(() => ({
    speed: jitter(sc.ticks.map((t) => t.speed), noise * 1.2, 7 + seed), accel: jitter(sc.ticks.map((t) => t.accel), noise * 0.15, 11 + seed),
    dev: jitter(sc.ticks.map((t) => t.dev), noise * 0.1, 13 + seed), score: sc.ticks.map((t) => Math.min(1, Math.max(0, +(t.score + (noise ? (jitter([0], 0.1, 17 + seed + t.t)[0] - 0.05) * 0 : 0)).toFixed(3)))),
  }), [sc, seed, noise]);
  const line = (vals, name, color, dashed) => ({ name, color, dashed, points: vals.map((v, i) => ({ x: i + 1, y: v })) });
  const peak = Math.max(...ser.score);
  const D = mock.meta.dataset;
  return (
    <>
      <PageHeader title="Scenario simulator" subtitle="Four threat and six benign scenarios generate the labelled sessions used for training. 12 ticks × 10 s." />
      <div className="grid g4" style={{ marginBottom: "1rem" }}>
        <Stat label="Sessions / dataset" value={D.sessions.toLocaleString()} /><Stat label="Threat share" value={`${D.threatShare}%`} tone="red" /><Stat label="Label noise" value={`${D.labelNoise}%`} tone="amber" /><Stat label="Seeds" value={D.seeds.join(", ")} tone="blue" />
      </div>
      <Card title="Scenario">
        <Segmented label="Scenario type" value={sc.type} onChange={(t) => setId(mock.scenarios.find((s) => s.type === t).id)} options={[{ value: "threat", label: "Threat (4)" }, { value: "benign", label: "Benign (6)" }]} />
        <div className="row" style={{ margin: ".8rem 0", flexWrap: "wrap" }}>{mock.scenarios.filter((s) => s.type === sc.type).map((s) => <Btn key={s.id} size="sm" variant={s.id === id ? "primary" : "ghost"} onClick={() => setId(s.id)}>{s.name}</Btn>)}</div>
        <p className="muted small" style={{ margin: 0 }}>{sc.blurb}</p>
        <div className="row" style={{ marginTop: ".6rem" }}><Badge tone={sc.type === "threat" ? "red" : "green"}>{sc.type}</Badge>{sc.lookalike && <Badge tone="amber">look-alike of {sc.lookalike}</Badge>}<Badge>expected: {sc.expected}</Badge>
          <Btn size="sm" variant="ghost" onClick={() => setSeed((s) => s + 1)}>Re-roll sensor noise</Btn>{seed > 0 && <Btn size="sm" variant="ghost" onClick={() => setSeed(0)}>Reset</Btn>}</div>
      </Card>
      <div className="grid g2" style={{ marginTop: "1rem" }}>
        <Card title="Speed & route deviation">
          <LineChart series={[line(ser.speed, "Speed (km/h)", COLORS.BLUE), line(ser.dev.map((d) => d * 10), "Route deviation (km × 10)", COLORS.PURPLE)]} xmin={1} xmax={12} xticks={[1, 3, 5, 7, 9, 11]} ymin={0} ymax={Math.ceil(Math.max(...ser.speed, ...ser.dev.map((d) => d * 10)) / 5) * 5 || 5} h={220} xlabel="Tick" />
          <Legend items={[{ name: "Speed (km/h)", color: COLORS.BLUE }, { name: "Route deviation (km × 10)", color: COLORS.PURPLE }]} /></Card>
        <Card title="Acceleration variance & risk score">
          <LineChart series={[line(ser.accel, "Accel. variance", COLORS.AMBER), line(ser.score, "Risk score", COLORS.GREEN)]} xmin={1} xmax={12} xticks={[1, 3, 5, 7, 9, 11]} ymin={0} ymax={Math.max(1, Math.ceil(Math.max(...ser.accel)))} h={220} xlabel="Tick"
            hlines={[{ y: state.config.high, color: LEVEL_COLOR.HIGH, label: "τ_high" }, { y: state.config.low, color: LEVEL_COLOR["CHECK-IN"], label: "τ_low" }]} />
          <Legend items={[{ name: "Accel. variance", color: COLORS.AMBER }, { name: "Risk score", color: COLORS.GREEN }]} />
          <p className="small muted">Peak {peak.toFixed(2)} → <b>{levelFor(peak, state.config)}</b> at the current thresholds.</p></Card>
        <Card title="Path"><MapView trail={sc.path.map((p, i) => ({ ...p, score: sc.ticks[i].score }))} height={260} /></Card>
        <Card title="Which features drove it"><ExplainBars contributions={sc.explanation} score={peak} /></Card>
      </div>
      <Note tone="info" title="About the noise button">It adds random jitter to the sensor traces only (a demo of robustness). The risk score line is the seeded model output.</Note>
    </>
  );
}
