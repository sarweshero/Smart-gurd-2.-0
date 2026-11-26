import { useStore, useAuth } from "../../store";
import { Card, PageHeader, Toggle, Btn, Note, Badge, Segmented, Table } from "../../components/ui";
import { askNotificationPermission, showNotification } from "../../lib/pwa";
import { download, fmtDateTime } from "../../lib/format";

export default function Privacy() {
  const me = useAuth();
  const { state, actions } = useStore();
  const reqs = state.privacyRequests.filter((r) => r.userId === me.id);
  const exportData = () => {
    download("smart-guardian-my-data.json", { account: { name: me.name, email: me.email, consent: me.consent },
      contacts: state.contacts.filter((c) => c.ownerId === me.id), alerts: state.alerts.filter((a) => a.userId === me.id), sessions: state.sessions.filter((s) => s.userId === me.id) });
    actions.toast("Your data was downloaded", "ok");
  };
  const testNotif = async () => {
    const p = await askNotificationPermission();
    if (p === "granted") showNotification("Smart Guardian", "Test alert: this is how a check-in reaches you."); else actions.toast(`Notifications: ${p}`);
  };
  return (
    <>
      <PageHeader title="Privacy & consent" subtitle="You decide which signals are used. Nothing here records audio or video." />
      <div className="grid g2">
        <Card title="Signals used for risk scoring">
          <Toggle label="Location" hint="GPS position, speed and distance from your usual route" checked={me.consent.location} onChange={(v) => actions.updateConsent(me.id, { location: v })} />
          <Toggle label="Motion sensors" hint="Accelerometer variance and sudden stops" checked={me.consent.motion} onChange={(v) => actions.updateConsent(me.id, { motion: v })} />
          {(!me.consent.location || !me.consent.motion) && <Note tone="warn" title="Reduced accuracy">In the paper’s ablation, removing motion lowers AUC from 0.961 to 0.914. Manual SOS still works.</Note>}
        </Card>
        <Card title="Retention">
          <p className="muted small" style={{ marginTop: 0 }}>How long motion and location history is kept before automatic deletion.</p>
          <Segmented label="Retention" value={me.consent.retentionDays} onChange={(v) => actions.updateConsent(me.id, { retentionDays: v })} options={[{ value: 7, label: "7 days" }, { value: 30, label: "30 days" }, { value: 90, label: "90 days" }]} />
          <div className="row" style={{ marginTop: "1rem" }}><Btn variant="ghost" icon="download" onClick={exportData}>Export my data</Btn>
            <Btn variant="danger" onClick={() => actions.addPrivacyRequest(me.id, "Delete motion data")}>Request deletion</Btn></div>
        </Card>
        <Card title="Notifications"><p className="muted small" style={{ marginTop: 0 }}>Check-in prompts use browser notifications when the app is in the background.</p><Btn variant="ghost" icon="bell" onClick={testNotif}>Send a test notification</Btn></Card>
        <Card title="What we never collect"><ul className="plain"><li>No audio or video recording</li><li>No contacts-book or message access</li><li>Live-location links expire after {state.config.linkExpiryHours} hours</li></ul></Card>
      </div>
      <div style={{ height: "1rem" }} />
      <Card title="My privacy requests" pad={false}>
        <Table dense rows={reqs} empty="No requests." columns={[{ key: "at", label: "Sent", render: (r) => fmtDateTime(r.at) }, { key: "type", label: "Request" }, { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "pending" ? "amber" : "green"}>{r.status}</Badge> }]} />
      </Card>
    </>
  );
}
