import { useState } from "react";
import { useStore } from "../../store";
import { Card, PageHeader, Btn, Badge, LevelBadge, Table, Note, Field } from "../../components/ui";
import { MapView } from "../../components/charts";
import { ScoreChart, scenarioScores, ExplainBars } from "../../components/extra";
import { Link, navigate } from "../../router";
import { fmtDateTime, fmtTime, scenarioById, accountById, ALERT_TYPE_LABEL } from "../../lib/format";

export default function Incidents({ params }) {
  const { state, actions } = useStore();
  const [note, setNote] = useState("");
  if (params?.id) {
    const a = state.alerts.find((x) => x.id === params.id);
    if (!a) return <Note tone="warn" title="Incident not found"><Link to="/admin/incidents">Back</Link></Note>;
    const u = accountById(a.userId); const sc = a.scenarioId ? scenarioById(a.scenarioId) : null;
    const notif = state.notifications.filter((n) => n.alertId === a.id);
    const notes = state.notes[a.id] || []; const acks = state.acks[a.id] || [];
    const tl = [{ at: a.startedAt, t: `${ALERT_TYPE_LABEL[a.type]} (${a.level})` }, ...notif.map((n) => ({ at: n.at, t: `${n.channel.toUpperCase()} to ${n.to} via ${n.provider}: ${n.status}` })), ...acks.map((k) => ({ at: k.at, t: `${k.by}: ${k.action}` })), ...(a.endedAt ? [{ at: a.endedAt, t: a.resolution }] : [])];
    return (
      <>
        <PageHeader title={a.id} subtitle={`${u?.name} · ${fmtDateTime(a.startedAt)}`} actions={<Btn variant="ghost" onClick={() => navigate("/admin/incidents")}>Back</Btn>} />
        {a.status === "active" && <Note tone="danger" title="Active SOS">Escalate to 112 if no contact has responded.</Note>}
        <div className="grid g2" style={{ marginTop: "1rem" }}>
          <Card title="Timeline">
            {tl.map((e, i) => <div key={i} className="log-item"><i /><span><span className="muted small">{fmtTime(e.at)}</span> {e.t}</span></div>)}
            <div className="row" style={{ marginTop: ".8rem" }}>
              <Btn size="sm" variant="danger" onClick={() => { actions.audit("Escalated to 112", a.id); actions.addNote(a.id, "Escalated to emergency services (112)"); actions.toast("Escalated to 112 (demo)", "ok"); }}>Escalate to 112</Btn>
              {a.status === "active" && <Btn size="sm" variant="ghost" onClick={() => { actions.addNote(a.id, "Closed by admin"); actions.toast("Open the user or contact view to close the live SOS"); }}>Request closure</Btn>}
            </div>
          </Card>
          <Card title="Location"><MapView trail={sc ? sc.path : (a.trail || [])} height={260} /></Card>
          {sc && <Card title="Score" subtitle={sc.name}><ScoreChart points={scenarioScores(sc.id)} h={220} /></Card>}
          {sc && <Card title="Why it fired"><ExplainBars contributions={sc.explanation} score={a.peak} /></Card>}
          <Card title="Admin notes">
            {notes.map((n, i) => <div key={i} className="log-item"><i /><span><b>{n.by}</b> {n.text}</span></div>)}
            <Field label="Add note"><textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            <Btn size="sm" disabled={!note.trim()} onClick={() => { actions.addNote(a.id, note.trim()); setNote(""); }}>Save note</Btn>
          </Card>
        </div>
      </>
    );
  }
  const rows = state.alerts;
  return (
    <>
      <PageHeader title="Incidents" subtitle="Every alert, including check-ins that the user cancelled." />
      <Card pad={false}>
        <Table rows={rows} onRowClick={(r) => navigate(`/admin/incidents/${r.id}`)}
          columns={[{ key: "id", label: "ID" }, { key: "startedAt", label: "When", render: (r) => fmtDateTime(r.startedAt) }, { key: "u", label: "User", render: (r) => accountById(r.userId)?.name },
            { key: "type", label: "Type", render: (r) => ALERT_TYPE_LABEL[r.type] }, { key: "level", label: "Level", render: (r) => <LevelBadge level={r.level} /> },
            { key: "n", label: "Contacts", align: "right", render: (r) => r.notified.length }, { key: "s", label: "Status", render: (r) => <Badge tone={r.status === "active" ? "red" : "gray"}>{r.status}</Badge> }]} />
      </Card>
    </>
  );
}
