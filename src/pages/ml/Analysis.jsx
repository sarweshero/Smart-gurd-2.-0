import mock from "../../data/mock.json";
import { Card, PageHeader, Table, Stat, Note, Badge } from "../../components/ui";
import { HBars, StackedBars } from "../../components/charts";
import { scenarioById } from "../../lib/format";

export default function Analysis() {
  const L = mock.latency;
  return (
    <>
      <PageHeader title="Analysis" subtitle="Ablation, robustness, latency and per-scenario behaviour." />
      <div className="grid g2">
        <Card title="Ablation (AUC)"><HBars rows={mock.ablation.map((a) => ({ label: a.label, value: a.auc }))} min={0.5} max={1} labelWidth={170} />
          <p className="small muted">Motion matters most: removing it costs 0.047 AUC, while device/time features alone are near chance (0.623).</p></Card>
        <Card title="Robustness (AUC)"><HBars rows={mock.robustness.map((a) => ({ label: a.label, value: a.auc }))} min={0.5} max={1} labelWidth={200} color="#7c3aed" />
          <p className="small muted">Sensor noise and missing readings hurt most; GPS drift barely matters.</p></Card>
        <Card title="Latency per scoring call">
          <div className="grid g2"><Stat label="Extraction (median)" value={`${L.extractionMedianMs} ms`} /><Stat label="Total (median)" value={`${L.totalMedianMs} ms`} tone="blue" /><Stat label="p95" value={`${L.p95Ms} ms`} tone="amber" /><Stat label="p99" value={`${L.p99Ms} ms`} tone="red" /></div>
          <p className="small muted">{L.note}</p></Card>
        <Card title="Logistic-regression coefficients"><Table dense rows={mock.lrCoefficients} columns={[{ key: "feature", label: "Feature", render: (r) => <code>{r.feature}</code> }, { key: "coef", label: "Coef.", align: "right", render: (r) => <b style={{ color: r.coef > 0 ? "#b91c1c" : "#0f766e" }}>{r.coef > 0 ? "+" : ""}{r.coef.toFixed(2)}</b> }, { key: "caveat", label: "", render: (r) => r.caveat ? <Badge tone="amber">{r.caveat}</Badge> : null }]} /></Card>
      </div>
      <Card title="Alert level reached, per scenario (%)" subtitle="Share of sessions ending LOW / CHECK-IN / HIGH">
        <StackedBars rows={mock.scenarioBehaviour.map((s) => ({ label: scenarioById(s.id).name, parts: [{ value: s.low, color: "#16a34a", name: "LOW" }, { value: s.checkin, color: "#f59e0b", name: "CHECK-IN" }, { value: s.high, color: "#dc2626", name: "HIGH" }] }))} />
        <Note tone="info" title="Read this carefully">Night walk is the weakest threat (80.5% HIGH) because deviation grows slowly. Dropped phone and detour are the benign look-alikes most likely to trigger a prompt.</Note>
      </Card>
    </>
  );
}
