import { useState } from "react";
import mock from "../../data/mock.json";
import { Card, PageHeader, Table, Badge, Segmented } from "../../components/ui";
import { HBars } from "../../components/charts";

export default function Features() {
  const [g, setG] = useState("all"); const [k, setK] = useState("all");
  const groups = [...new Set(mock.features.map((f) => f.group))];
  const rows = mock.features.filter((f) => (g === "all" || f.group === g) && (k === "all" || f.kind === k));
  const top = [...mock.features].sort((a, b) => b.importance - a.importance).slice(0, 10);
  return (
    <>
      <PageHeader title="Features" subtitle="Table III · 20 features: 10 snapshot (current tick) and 10 window (trend over the session so far)." />
      <Card pad={false}>
        <div className="row" style={{ padding: ".8rem 1rem", flexWrap: "wrap" }}>
          <Segmented label="Group" value={g} onChange={setG} options={[{ value: "all", label: "All groups" }, ...groups.map((x) => ({ value: x, label: x }))]} />
          <Segmented label="Kind" value={k} onChange={setK} options={[{ value: "all", label: "All" }, { value: "snapshot", label: "Snapshot" }, { value: "window", label: "Window" }]} />
        </div>
        <Table dense rows={rows} columns={[{ key: "name", label: "Feature", render: (r) => <code>{r.name}</code> }, { key: "group", label: "Group", render: (r) => <Badge tone="blue">{r.group}</Badge> }, { key: "kind", label: "Kind" }, { key: "desc", label: "Meaning" }, { key: "importance", label: "Importance", align: "right", render: (r) => r.importance.toFixed(3) }]} />
      </Card>
      <div style={{ height: "1rem" }} />
      <Card title="Permutation importance (top 10)" subtitle="Drop in AUC when a feature is shuffled"><HBars rows={top.map((f) => ({ label: f.name, value: f.importance }))} max={Math.max(...top.map((f) => f.importance)) * 1.1} fmt={(v) => v.toFixed(3)} labelWidth={170} color="#7c3aed" /></Card>
    </>
  );
}
