import mock from "../../data/mock.json";
import { useStore, useAuth } from "../../store";
import { useSim } from "../../sim";
import { Card, PageHeader, Btn, Badge, LevelBadge, Stat, Icon, Note, Avatar } from "../../components/ui";
import { HoldButton } from "../../components/extra";
import { Gauge } from "../../components/charts";
import { Link, navigate } from "../../router";
import { fmtDateTime, levelFor, scenarioById, ALERT_TYPE_LABEL } from "../../lib/format";

export default function UserHome() {
  const me = useAuth();
  const { state } = useStore();
  const { sim, sosNow, markSafe } = useSim();
  const mine = state.contacts.filter((c) => c.ownerId === me.id).sort((a, b) => a.priority - b.priority);
  const alerts = state.alerts.filter((a) => a.userId === me.id).slice(0, 4);
  const sessions = state.sessions.filter((s) => s.userId === me.id);
  const last = sim.history.at(-1);
  const score = last?.score ?? 0.06;
  const level = levelFor(score, state.config);
  const monitoring = sim.status === "running" || sim.status === "prompt" || sim.status === "sos";
  const sos = state.activeSos && state.activeSos.userId === me.id;
  const absorbed = state.alerts.filter((a) => a.userId === me.id && a.type === "CHECKIN_CANCELLED").length;

  return (
    <>
      <PageHeader title={`Hi ${me.name.split(" ")[0]}`} subtitle="Smart Guardian watches ordinary phone signals and asks before it alerts anyone." />
      {sos && (
        <Note tone="danger" title="SOS is active">
          Your contacts have been notified and can see your live location.
          <div className="row" style={{ marginTop: ".5rem" }}><Btn size="sm" onClick={markSafe}>I’m safe – close SOS</Btn><Btn size="sm" variant="ghost" onClick={() => navigate("/user/monitor")}>Open live monitor</Btn></div>
        </Note>
      )}
      <div className="grid g-wide" style={{ marginTop: sos ? "1rem" : 0 }}>
        <Card title="Protection status" action={<Badge tone={monitoring ? "green" : "gray"}>{monitoring ? "Monitoring" : "Not monitoring"}</Badge>}>
          <Gauge score={score} low={state.config.low} high={state.config.high} level={level} />
          <div className="center"><LevelBadge level={level} /> <span className="muted small">thresholds {state.config.low} / {state.config.high}</span></div>
          <div className="row" style={{ justifyContent: "center", marginTop: ".8rem" }}>
            <Btn icon="pulse" onClick={() => navigate("/user/monitor")}>{monitoring ? "Open live monitor" : "Start a monitoring demo"}</Btn>
          </div>
        </Card>
        <Card title="Emergency SOS" subtitle="Works in every state, even without monitoring">
          <div className="sos-wrap">
            <HoldButton onComplete={sosNow} disabled={!!sos} />
            <p className="muted small center">Press and hold for 1.5 seconds. {mine.length} contact{mine.length === 1 ? "" : "s"} will get an SMS, push and/or e-mail with an expiring live-location link.</p>
          </div>
        </Card>
      </div>
      <div className="grid g3" style={{ margin: "1rem 0" }}>
        <Stat icon="shield" label="Sessions monitored" value={sessions.length} />
        <Stat icon="zap" label="False alarms absorbed by check-in" value={absorbed} tone="blue" hint="cancelled before contacts were told" />
        <Stat icon="users" label="Emergency contacts" value={mine.length} tone="amber" />
      </div>
      <div className="grid g2">
        <Card title="Your emergency contacts" action={<Link to="/user/contacts">Manage</Link>}>
          <div className="list">
            {mine.map((c) => (
              <div key={c.id} className="row between"><span className="row"><Avatar name={c.name} color="#b45309" /><span><b>{c.name}</b><span className="muted small block">{c.relation} · priority {c.priority}</span></span></span>
                <span className="row">{Object.entries(c.channels).filter(([, v]) => v).map(([k]) => <Badge key={k}>{k}</Badge>)}</span></div>
            ))}
          </div>
        </Card>
        <Card title="Recent alerts" action={<Link to="/user/history">History</Link>}>
          <div className="list">
            {alerts.length === 0 && <p className="muted">No alerts yet.</p>}
            {alerts.map((a) => (
              <Link key={a.id} to={`/user/history/${a.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                <div className="row between"><span><b>{scenarioById(a.scenarioId)?.name || "Manual SOS"}</b><span className="muted small block">{ALERT_TYPE_LABEL[a.type]} · {fmtDateTime(a.startedAt)}</span></span><LevelBadge level={a.level} /></div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
      <Note title="How the two-stage alert protects you" tone="info">
        <span>If your risk score is elevated, you get a short prompt (15 s for CHECK-IN, 5 s for HIGH). Tap <b>I’m safe</b> to stop it. If you do not answer, your contacts are notified. A manual SOS skips the prompt.</span>
      </Note>
    </>
  );
}
