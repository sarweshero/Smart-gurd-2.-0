import { useStore, useAuth } from "../../store";
import { Card, PageHeader, Badge, LevelBadge, Table, Btn, Note, Stat } from "../../components/ui";
import { MapView } from "../../components/charts";
import { ScoreChart, scenarioScores, ExplainBars } from "../../components/extra";
import { Link, navigate } from "../../router";
import { fmtDateTime, scenarioById, ALERT_TYPE_LABEL, timeAgo, token } from "../../lib/format";

const TONE = { CHECKIN_CANCELLED: "green", SOS_TIMEOUT: "red", SOS_MANUAL: "red" };

export default function History({ params }) {
  const me = useAuth();
  const { state } = useStore();
  const alerts = state.alerts.filter((a) => a.userId === me.id);
  const sessions = state.sessions.filter((s) => s.userId === me.id);

  if (params?.id) {
    const a = state.alerts.find((x) => x.id === params.id && x.userId === me.id);
    if (!a) return <Note tone="warn" title="Alert not found"><Link to="/user/history">Back to history</Link></Note>;
    const sc = a.scenarioId ? scenarioById(a.scenarioId) : null;
    const notes = state.notifications.filter((n) => n.alertId === a.id);
    const contactName = (id) => state.contacts.find((c) => c.id === id)?.name || "Contact";
    return (
      <>
        <PageHeader title={a.id} subtitle={`${ALERT_TYPE_LABEL[a.type]} · ${fmtDateTime(a.startedAt)}`} actions={<Btn variant="ghost" onClick={() => navigate("/user/history")}>Back</Btn>} />
        <div className="grid g3" style={{ marginBottom: "1rem" }}>
          <Stat label="Level" value={<LevelBadge level={a.level} />} />
          <Stat label="Peak score" value={a.peak != null ? a.peak.toFixed(2) : "—"} />
          <Stat label="Outcome" value={<span style={{ fontSize: "1rem" }}>{a.resolution || (a.status === "active" ? "Active" : "—")}</span>} />
        </div>
        <div className="grid g2">
          {sc ? <Card title="Risk score during the session" subtitle={sc.name}><ScoreChart points={scenarioScores(sc.id)} /></Card> : <Card title="Manual SOS"><p className="muted">This alert was started by pressing the SOS button, so no model score applies.</p></Card>}
          <Card title="Where"><MapView trail={sc ? sc.path.map((p, i) => ({ ...p, score: sc.ticks[i]?.score })) : (a.trail || [])} height={260} /></Card>
          {sc && <Card title="Why this alert?"><ExplainBars contributions={sc.explanation} score={a.peak} /></Card>}
          <Card title="Who was told">
            {notes.length === 0 ? <p className="muted">Nobody – the check-in was cancelled before contacts were notified.</p> :
              <Table dense columns={[{ key: "c", label: "Contact", render: (n) => contactName(n.contactId) }, { key: "channel", label: "Channel" }, { key: "status", label: "Status", render: (n) => <Badge tone={n.status === "delivered" ? "green" : "red"}>{n.status}</Badge> }]} rows={notes} />}
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="History" subtitle="Alerts and monitored sessions. Motion data is kept for the retention period you set in Privacy." />
      <Card title="Alerts" pad={false}>
        <Table rows={alerts} empty="No alerts yet – try the live monitor." onRowClick={(r) => navigate(`/user/history/${r.id}`)}
          columns={[{ key: "startedAt", label: "When", render: (r) => <span>{fmtDateTime(r.startedAt)}<span className="muted small block">{timeAgo(r.startedAt)}</span></span> },
            { key: "type", label: "Type", render: (r) => <Badge tone={TONE[r.type]}>{ALERT_TYPE_LABEL[r.type]}</Badge> },
            { key: "scenarioId", label: "Scenario", render: (r) => scenarioById(r.scenarioId)?.name || "Manual SOS" },
            { key: "level", label: "Level", render: (r) => <LevelBadge level={r.level} /> },
            { key: "peak", label: "Peak", align: "right", render: (r) => r.peak != null ? r.peak.toFixed(2) : "—" }]} />
      </Card>
      <div style={{ height: "1rem" }} />
      <Card title="Monitored sessions" pad={false}>
        <Table dense rows={sessions} columns={[{ key: "startedAt", label: "Started", render: (r) => fmtDateTime(r.startedAt) }, { key: "scenarioId", label: "Scenario", render: (r) => scenarioById(r.scenarioId)?.name || r.scenarioId },
          { key: "outcome", label: "Outcome" }, { key: "peak", label: "Peak", align: "right", render: (r) => r.peak.toFixed(2) }]} />
      </Card>
    </>
  );
}
