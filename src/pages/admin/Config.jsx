import { useStore } from "../../store";
import { Card, PageHeader, Btn, Segmented, Field, Note, Toggle } from "../../components/ui";
import { HBars } from "../../components/charts";
import mock from "../../data/mock.json";

export default function Config() {
  const { state, actions } = useStore();
  const c = state.config;
  const ratio = c.costFN / c.costFP; const tau = 1 / (1 + ratio);
  const num = (k, min, max, step = 1) => <input type="number" min={min} max={max} step={step} value={c[k]} onChange={(e) => actions.setConfig({ [k]: +e.target.value, preset: "custom" })} />;
  const bad = c.low >= c.high;
  return (
    <>
      <PageHeader title="Alert configuration" subtitle="Thresholds and windows applied to every user’s monitoring session immediately." actions={<Btn variant="ghost" onClick={actions.resetDemo}>Reset demo data</Btn>} />
      <div className="grid g2">
        <Card title="Thresholds">
          <Segmented label="Preset" value={c.preset} onChange={(v) => v !== "custom" && actions.applyPreset(v)} options={[{ value: "tuned", label: "Phase 2 · 0.29 / 0.34" }, { value: "phase1", label: "Phase 1 · 0.35 / 0.70" }, { value: "custom", label: "Custom" }]} />
          <div className="grid g2" style={{ marginTop: "1rem" }}>
            <Field label={`τ_low (CHECK-IN) ${c.low}`}><input type="range" min="0.05" max="0.95" step="0.01" value={c.low} onChange={(e) => actions.setConfig({ low: +e.target.value, preset: "custom" })} /></Field>
            <Field label={`τ_high (HIGH) ${c.high}`}><input type="range" min="0.05" max="0.95" step="0.01" value={c.high} onChange={(e) => actions.setConfig({ high: +e.target.value, preset: "custom" })} /></Field>
          </div>
          {bad && <Note tone="warn" title="Invalid">τ_low must be below τ_high.</Note>}
          <p className="muted small">Policy: p &lt; τ_low → LOW · τ_low ≤ p &lt; τ_high → CHECK-IN · p ≥ τ_high → HIGH. The Phase 2 preset was tuned on validation data (paper Table VI).</p>
        </Card>
        <Card title="Cost ratio">
          <div className="grid g2"><Field label="Cost of a missed threat (C_FN)">{num("costFN", 1, 20)}</Field><Field label="Cost of a false alarm (C_FP)">{num("costFP", 1, 20)}</Field></div>
          <p>Theoretical decision threshold τ* = 1 / (1 + {ratio.toFixed(1)}) = <b>{tau.toFixed(3)}</b>. The paper uses 5 : 1, so τ* = 0.167 for a perfectly calibrated model.</p>
          <HBars rows={mock.operatingPoints.map((o) => ({ label: `τ ${o.threshold}`, value: o.cost }))} max={300} min={0} fmt={(v) => v.toFixed(0)} labelWidth={70} color="#7c3aed" />
        </Card>
        <Card title="Timers & links">
          <div className="grid g2"><Field label="CHECK-IN window (s)">{num("checkinSeconds", 5, 60)}</Field><Field label="HIGH window (s)">{num("highSeconds", 3, 30)}</Field>
            <Field label="Link expiry (hours)">{num("linkExpiryHours", 1, 24)}</Field><Field label="Data retention (days)">{num("retentionDays", 1, 180)}</Field></div>
        </Card>
      </div>
    </>
  );
}
