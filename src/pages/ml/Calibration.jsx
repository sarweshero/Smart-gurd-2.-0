import { useState } from "react";
import mock from "../../data/mock.json";
import { Card, PageHeader, Table, Field, Note, Badge } from "../../components/ui";
import { LineChart, Legend, HBars, COLORS } from "../../components/charts";

export default function Calibration() {
  const [ratio, setRatio] = useState(5);
  const tau = 1 / (1 + ratio);
  const R = mock.reliability;
  const diag = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
  const pts = (a) => a.map((p) => ({ x: p.conf, y: p.acc }));
  return (
    <>
      <PageHeader title="Calibration & thresholds" subtitle="A score is only useful as a probability if it is calibrated. Tables V and VI." />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Card title="Calibration error (Table V)" pad={false}>
          <Table dense rows={mock.calibration} columns={[{ key: "model", label: "Model" }, { key: "method", label: "Method" }, { key: "ece", label: "ECE", align: "right", render: (r) => r.ece.toFixed(3) }, { key: "brier", label: "Brier", align: "right", render: (r) => r.brier.toFixed(3) }, { key: "logloss", label: "Log loss", align: "right", render: (r) => r.logloss.toFixed(3) }]} />
        </Card>
        <Card title="Reliability curve · logistic regression">
          <LineChart series={[{ name: "Perfect", color: "#94a3b8", dashed: true, points: diag }, { name: "Raw (ECE 0.068)", color: COLORS.RED, points: pts(R.lrRaw), dots: true }, { name: "Isotonic (ECE 0.020)", color: COLORS.GREEN, points: pts(R.lrIsotonic), dots: true }]} xmin={0} xmax={1} xticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} h={240} xlabel="Predicted probability" ylabel="Observed frequency" />
          <Legend items={[{ name: "Perfect", color: "#94a3b8" }, { name: "Raw", color: COLORS.RED }, { name: "Isotonic", color: COLORS.GREEN }]} />
          <p className="muted small">{R.note}</p>
        </Card>
        <Card title="Cost-based threshold">
          <Field label={`C_FN : C_FP = ${ratio} : 1`}><input type="range" min="1" max="20" value={ratio} onChange={(e) => setRatio(+e.target.value)} /></Field>
          <p style={{ fontSize: "1.1rem" }}>τ* = 1 / (1 + {ratio}) = <b>{tau.toFixed(3)}</b></p>
          <Note tone="info" title="Why the deployed thresholds are higher than τ*">A missed threat is costed at {ratio}× a false alarm, so a perfectly calibrated model would alert from p ≈ {tau.toFixed(2)}. The paper’s tuned values 0.29 / 0.34 were chosen on validation data to keep false alarms manageable; they are not a derived optimum.</Note>
        </Card>
        <Card title="Operating points (Table VI)" pad={false}>
          <Table dense rows={mock.operatingPoints} columns={[{ key: "threshold", label: "τ", render: (r) => <span><b>{r.threshold}</b> {r.label && <Badge tone="gray">{r.label}</Badge>}</span> }, { key: "recall", label: "Recall %", align: "right" }, { key: "fpRate", label: "FP %", align: "right" }, { key: "cost", label: "Cost", align: "right", render: (r) => r.cost.toFixed(1) }]} />
          <div style={{ padding: "1rem" }}><HBars rows={mock.operatingPoints.map((o) => ({ label: `τ ${o.threshold}`, value: o.cost }))} min={0} max={300} fmt={(v) => v.toFixed(0)} labelWidth={70} color="#7c3aed" /></div>
        </Card>
      </div>
    </>
  );
}
