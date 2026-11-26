import { useState } from "react";
import mock from "../../data/mock.json";
import { Card, PageHeader, Table, Badge, Segmented, Note, Stat } from "../../components/ui";
import { HBars, Legend } from "../../components/charts";

export default function Models() {
  const [view, setView] = useState("window");
  const M = mock.models;
  return (
    <>
      <PageHeader title="Models" subtitle={`Paper Table IV · ${mock.meta.dataset.sessions.toLocaleString()} simulated sessions × 5 seeded datasets · split ${mock.meta.dataset.split}`} />
      <Note tone="warn" title="Simulated data only">All metrics come from a simulator, not real incidents. Treat them as a comparison of methods, not as field performance.</Note>
      <div className="grid g3" style={{ margin: "1rem 0" }}>
        <Stat label="Selected model" value="HGB" hint="HistGradientBoosting + isotonic" icon="cpu" />
        <Stat label="Best AUC (RF)" value="0.964" tone="blue" hint="differences within one SD" />
        <Stat label="Phase 1 → 2 (LR)" value="0.745 → 0.951" tone="amber" hint="after window features" />
      </div>
      <Card title="Model comparison (Table IV)" pad={false}>
        <Table rows={M} columns={[{ key: "name", label: "Model", render: (r) => <span><b>{r.name}</b>{r.selected && <> <Badge tone="green">selected</Badge></>}<span className="muted small block">{r.config}</span></span> },
          { key: "auc", label: "AUC", align: "right", render: (r) => `${r.auc.toFixed(3)} ± ${r.sd.toFixed(3)}` }, { key: "ap", label: "AP", align: "right", render: (r) => r.ap.toFixed(3) },
          { key: "precision", label: "Precision", align: "right", render: (r) => r.precision.toFixed(3) }, { key: "recall", label: "Recall", align: "right", render: (r) => r.recall.toFixed(3) }, { key: "f1", label: "F1", align: "right", render: (r) => r.f1.toFixed(3) }]} />
      </Card>
      <div className="grid g2" style={{ marginTop: "1rem" }}>
        <Card title="ROC-AUC" action={<Segmented label="Feature set" value={view} onChange={setView} options={[{ value: "window", label: "All 20 features" }, { value: "snapshot", label: "Snapshot only" }]} />}>
          {view === "window" ? <HBars rows={M.map((m) => ({ label: m.name, value: m.auc }))} min={0.9} max={0.97} highlight={(r) => r.label === "Hist. Gradient Boosting"} />
            : <><HBars rows={M.filter((m) => m.snapshotAuc).map((m) => ({ label: m.name, value: m.snapshotAuc }))} min={0.85} max={0.97} /><p className="muted small">Paper reports snapshot-only results for LR and HGB. Adding window features gains about 0.06 for LR.</p></>}
        </Card>
        <Card title="Phase 1 vs Phase 2 (AUC)">
          <HBars rows={[{ label: "LR · Phase 1 (snapshot, weak labels)", value: M[0].phase1Auc }, { label: "HGB · Phase 1", value: M[1].phase1Auc }, { label: "LR · Phase 2", value: M[0].auc }, { label: "HGB · Phase 2", value: M[1].auc }]} min={0.6} max={1} labelWidth={230} color="#0f766e" />
          <p className="muted small">Phase 1 scored a single snapshot; Phase 2 adds 10 window features, labelled simulator sessions and calibration.</p>
        </Card>
      </div>
    </>
  );
}
