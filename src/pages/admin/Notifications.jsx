import { useState } from "react";
import { useStore } from "../../store";
import { Card, PageHeader, Badge, Table, Stat, Segmented } from "../../components/ui";
import { HBars } from "../../components/charts";
import { fmtDateTime, smsText } from "../../lib/format";

export default function Notifications() {
  const { state } = useStore();
  const [ch, setCh] = useState("all");
  const N = state.notifications;
  const rows = N.filter((n) => ch === "all" || n.channel === ch);
  const by = (c) => N.filter((n) => n.channel === c);
  const rate = (c) => (by(c).length ? (by(c).filter((n) => n.status === "delivered").length / by(c).length) * 100 : 0);
  const name = (id) => state.contacts.find((c) => c.id === id)?.name || id;
  return (
    <>
      <PageHeader title="Notifications" subtitle="Delivery log across SMS (Twilio), push (FCM) and e-mail. Demo values – no messages are really sent." />
      <div className="grid g3">{["sms", "push", "email"].map((c) => <Stat key={c} label={{ sms: "SMS · Twilio", push: "Push · FCM", email: "E-mail · SMTP" }[c]} value={`${rate(c).toFixed(0)}%`} hint={`${by(c).length} sent`} icon={{ sms: "chat", push: "bell", email: "mail" }[c]} />)}</div>
      <div className="grid g-wide" style={{ margin: "1rem 0" }}>
        <Card title="Delivery log" pad={false} action={<Segmented label="Channel" value={ch} onChange={setCh} options={["all", "sms", "push", "email"].map((v) => ({ value: v, label: v }))} />}>
          <Table dense rows={rows.slice(0, 40)} columns={[{ key: "at", label: "Time", render: (r) => fmtDateTime(r.at) }, { key: "alertId", label: "Alert" }, { key: "c", label: "Contact", render: (r) => name(r.contactId) },
            { key: "channel", label: "Channel" }, { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "delivered" ? "green" : "red"}>{r.status}</Badge> }, { key: "error", label: "Error", render: (r) => r.error || "—" }]} />
        </Card>
        <Card title="SMS template"><div className="sms">{smsText("Ananya R.", "sg.demo/l/x7k2m9", state.config.linkExpiryHours)}</div><p className="muted small">Live links are random tokens and expire after {state.config.linkExpiryHours} h (Config).</p></Card>
      </div>
      <Card title="Delivery rate by channel"><HBars rows={["sms", "push", "email"].map((c) => ({ label: c, value: rate(c) }))} max={100} fmt={(v) => `${v.toFixed(0)}%`} labelWidth={80} /></Card>
    </>
  );
}
