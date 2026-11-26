import { useStore } from "../../store";
import { Card, PageHeader, Badge, Table, Btn, Note, Stat } from "../../components/ui";
import { StateMachine } from "../../components/charts";
import mock from "../../data/mock.json";

export default function System() {
  const { state, actions } = useStore();
  const L = mock.latency;
  return (
    <>
      <PageHeader title="System & model registry" subtitle="The paper’s architecture was designed and a scoring service prototyped; it was not deployed. This page shows the intended operations view." />
      <Note tone="warn" title="Designed, not deployed">Service status below is simulated for the demo.</Note>
      <div className="grid g4" style={{ margin: "1rem 0" }}>
        <Stat label="Feature extraction" value={`${L.extractionMedianMs} ms`} hint="median" /><Stat label="Total scoring" value={`${L.totalMedianMs} ms`} hint="median" tone="blue" />
        <Stat label="p95 / p99" value={`${L.p95Ms} / ${L.p99Ms} ms`} tone="amber" /><Stat label="Tick interval" value={`${L.tickIntervalS} s`} hint="so scoring is far under budget" />
      </div>
      <Card title="Services" pad={false}>
        <Table dense rows={mock.services} columns={[{ key: "name", label: "Service", render: (r) => <span><b>{r.name}</b><span className="muted small block">{r.role}</span></span> }, { key: "tech", label: "Tech" }, { key: "version", label: "Ver." },
          { key: "paperStatus", label: "Paper status" }, { key: "demoStatus", label: "Demo", render: (r) => <Badge tone="green">{r.demoStatus}</Badge> }]} />
      </Card>
      <div style={{ height: "1rem" }} />
      <Card title="Model registry" subtitle="Promote a staged model or roll back" pad={false}>
        <Table rows={state.modelRegistry} columns={[{ key: "id", label: "ID" }, { key: "name", label: "Model", render: (r) => <span><b>{r.name}</b><span className="muted small block">{r.trainedOn}</span></span> }, { key: "auc", label: "AUC", align: "right", render: (r) => r.auc.toFixed(3) },
          { key: "date", label: "Date" }, { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "active" ? "green" : r.status === "staged" ? "amber" : "gray"}>{r.status}</Badge> },
          { key: "a", label: "", render: (r) => r.status === "active" ? null : <Btn size="sm" variant="ghost" onClick={() => actions.setModelStatus(r.id, "active")}>{r.status === "staged" ? "Promote" : "Roll back to this"}</Btn> }]} />
      </Card>
      <div style={{ height: "1rem" }} />
      <Card title="Alert state machine"><StateMachine /></Card>
      <p className="muted small">{L.note}</p>
    </>
  );
}
