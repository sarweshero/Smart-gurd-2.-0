import { useState } from "react";
import { useStore, useAuth } from "../../store";
import { Card, PageHeader, Btn, Badge, LevelBadge, Note, Table, Stat, Avatar } from "../../components/ui";
import { MapView } from "../../components/charts";
import { Link, navigate } from "../../router";
import { fmtDateTime, fmtTime, timeAgo, scenarioById, smsText, ALERT_TYPE_LABEL } from "../../lib/format";

function useMyAlerts() {
  const me = useAuth();
  const { state } = useStore();
  const myContactIds = state.contacts.filter((c) => c.accountId === me.id).map((c) => c.id);
  const owners = new Set(state.contacts.filter((c) => c.accountId === me.id).map((c) => c.ownerId));
  const alerts = state.alerts.filter((a) => owners.has(a.userId) && a.notified.some((id) => myContactIds.includes(id)));
  return { me, state, alerts, owners, myContactIds };
}

export default function Inbox({ params }) {
  const { me, state, alerts } = useMyAlerts();
  const { actions } = useStore();
  const [calling, setCalling] = useState(false);
  const owner = (a) => state.accounts.find((x) => x.id === a.userId);

  if (params?.id) {
    const a = alerts.find((x) => x.id === params.id);
    if (!a) return <Note tone="warn" title="Alert not found"><Link to="/contact">Back to inbox</Link></Note>;
    const u = owner(a);
    const sos = state.activeSos && state.activeSos.id === a.id ? state.activeSos : null;
    const sc = a.scenarioId ? scenarioById(a.scenarioId) : null;
    const trail = sos?.trail?.length ? sos.trail : a.trail?.length ? a.trail : sc ? sc.path : [];
    const acks = state.acks[a.id] || [];
    const link = sos?.link || `sg.demo/l/${a.id.toLowerCase()}`;
    const live = a.status === "active";
    return (
      <>
        <PageHeader title={`${u.name} ${live ? "needs help" : "alert"}`} subtitle={`${ALERT_TYPE_LABEL[a.type]} · started ${fmtDateTime(a.startedAt)}`}
          actions={<Btn variant="ghost" onClick={() => navigate("/contact")}>Back</Btn>} />
        {live && <Note tone="danger" title="Active emergency">Live location updates every few seconds. Call her first; use 112 if you cannot reach her.</Note>}
        <div className="grid g-wide" style={{ marginTop: "1rem" }}>
          <Card title="Live location" action={live ? <Badge tone="red">LIVE</Badge> : <Badge>ended</Badge>}>
            <MapView trail={trail.map((p, i) => ({ ...p, score: i === trail.length - 1 && live ? 1 : undefined }))} height={300} label={`${u.name} – demo map`} />
            <p className="small muted">Link expires after {state.config.linkExpiryHours} hours. <Link to={`/l/${sos?.token || "demo"}`}>Open the public live link</Link> (no login needed).</p>
          </Card>
          <div className="stack">
            <Card title="Respond">
              <div className="stack gap-s">
                <Btn icon="phone" onClick={() => { setCalling(true); actions.ack(a.id, `Called ${u.name}`); }}>Call {u.name.split(" ")[0]} {u.phone}</Btn>
                <Btn variant="ghost" onClick={() => actions.ack(a.id, "Acknowledged")}>Acknowledge</Btn>
                <Btn variant="ghost" onClick={() => actions.ack(a.id, "On my way")}>I’m on my way</Btn>
                <Btn variant="danger" onClick={() => actions.ack(a.id, "Called emergency services (112)")}>Call 112</Btn>
                {live && <Btn variant="ghost" onClick={() => actions.endSos("Resolved by contact " + me.name)}>Mark resolved</Btn>}
              </div>
              {calling && <p className="small muted">Demo only – no real call is placed.</p>}
            </Card>
            <Card title="SMS you received"><div className="sms">{smsText(u.name, link, state.config.linkExpiryHours)}</div></Card>
            <Card title="Responses">
              {acks.length === 0 ? <p className="muted small">No responses yet.</p> : acks.map((r, i) => <div key={i} className="log-item"><i /><span><b>{r.by}</b> · {r.action} <span className="muted small">{fmtTime(r.at)}</span></span></div>)}
            </Card>
          </div>
        </div>
      </>
    );
  }

  const active = alerts.filter((a) => a.status === "active");
  const past = alerts.filter((a) => a.status !== "active");
  return (
    <>
      <PageHeader title={`Hello ${me.name.split(" ")[0]}`} subtitle="You are listed as an emergency contact. Alerts appear here and by SMS, push and e-mail." />
      {active.map((a) => (
        <Note key={a.id} tone="danger" title={`${owner(a).name} sent an SOS`}>
          Started {timeAgo(a.startedAt)}. <Btn size="sm" onClick={() => navigate(`/contact/alert/${a.id}`)}>Open live location</Btn>
        </Note>
      ))}
      {active.length === 0 && <Note tone="info" title="No active alerts">When someone you protect sends an SOS it appears here instantly. Tip: sign in as Ananya in another tab, start a scenario and ignore the prompt.</Note>}
      <div className="grid g3" style={{ margin: "1rem 0" }}>
        <Stat label="People you protect" value={new Set(alerts.map((a) => a.userId)).size || 1} icon="users" />
        <Stat label="Alerts received" value={alerts.length} icon="bell" tone="amber" />
        <Stat label="Active now" value={active.length} icon="alert" tone={active.length ? "red" : "green"} />
      </div>
      <Card title="Alert history" pad={false}>
        <Table rows={past} empty="No past alerts." onRowClick={(r) => navigate(`/contact/alert/${r.id}`)}
          columns={[{ key: "startedAt", label: "When", render: (r) => fmtDateTime(r.startedAt) }, { key: "u", label: "Person", render: (r) => <span className="row"><Avatar name={owner(r).name} size={26} />{owner(r).name}</span> },
            { key: "type", label: "Type", render: (r) => ALERT_TYPE_LABEL[r.type] }, { key: "level", label: "Level", render: (r) => <LevelBadge level={r.level} /> }, { key: "resolution", label: "Outcome" }]} />
      </Card>
    </>
  );
}
