import { useStore } from "../../store";
import { Card, PageHeader, Stat, Badge, LevelBadge, Table } from "../../components/ui";
import { Columns, Donut, COLORS } from "../../components/charts";
import mock from "../../data/mock.json";
import { navigate } from "../../router";
import { fmtDateTime, scenarioById, accountById, ALERT_TYPE_LABEL } from "../../lib/format";

export default function Overview() {
  const { state } = useStore();
  const A = state.alerts;
  const cancelled = A.filter((a) => a.type === "CHECKIN_CANCELLED").length;
  const sosAlerts = A.filter((a) => a.type !== "CHECKIN_CANCELLED");
  const active = A.filter((a) => a.status === "active").length;
  const delivered = state.notifications.filter((n) => n.status === "delivered").length;
  const rate = state.notifications.length ? (delivered / state.notifications.length) * 100 : 100;
  const byDay = {};
  A.forEach((a) => { const d = a.startedAt.slice(5, 10); byDay[d] = (byDay[d] || 0) + 1; });
  const days = Object.keys(byDay).sort().slice(-7);
  const outcome = [
    { name: "Check-in cancelled", value: cancelled, color: COLORS.GREEN },
    { name: "SOS – timeout", value: A.filter((a) => a.type === "SOS_TIMEOUT").length, color: COLORS.RED },
    { name: "SOS – manual", value: A.filter((a) => a.type === "SOS_MANUAL").length, color: COLORS.AMBER },
  ];
  return (
    <>
      <PageHeader title="Operations overview" subtitle={`Seeded demo data · thresholds ${state.config.low} / ${state.config.high} (${state.config.preset})`} />
      <div className="grid g4">
        <Stat icon="users" label="Accounts" value={state.accounts.length} hint={`${state.accounts.filter((a) => a.status === "suspended").length} suspended`} />
        <Stat icon="alert" label="Active incidents" value={active} tone={active ? "red" : "green"} />
        <Stat icon="shield" label="False alarms absorbed" value={cancelled} tone="blue" hint="cancelled during check-in" />
        <Stat icon="mail" label="Notification delivery" value={`${rate.toFixed(0)}%`} tone="amber" hint={`${state.notifications.length} sent`} />
      </div>
      <div className="grid g2" style={{ marginTop: "1rem" }}>
        <Card title="Alerts per day"><Columns data={days.map((d) => ({ label: d, value: byDay[d] }))} /></Card>
        <Card title="Outcome mix"><Donut parts={outcome} label={A.length} sub="alerts" /></Card>
      </div>
      <div className="grid g-wide" style={{ marginTop: "1rem" }}>
        <Card title="Latest incidents" pad={false} action={<a href="#/admin/incidents">All</a>}>
          <Table dense rows={sosAlerts.slice(0, 6)} onRowClick={(r) => navigate(`/admin/incidents/${r.id}`)} columns={[{ key: "id", label: "ID" }, { key: "u", label: "User", render: (r) => accountById(r.userId)?.name }, { key: "type", label: "Type", render: (r) => ALERT_TYPE_LABEL[r.type] },
            { key: "level", label: "Level", render: (r) => <LevelBadge level={r.level} /> }, { key: "s", label: "Status", render: (r) => <Badge tone={r.status === "active" ? "red" : "gray"}>{r.status}</Badge> }]} />
        </Card>
        <Card title="Service health" subtitle="Paper architecture – designed, not deployed">
          <div className="list">{mock.services.map((s) => <div key={s.id} className="row between"><span>{s.name}</span><Badge tone="green">{s.demoStatus}</Badge></div>)}</div>
        </Card>
      </div>
    </>
  );
}
