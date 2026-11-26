import { useStore, useAuth } from "../../store";
import { Card, PageHeader, Toggle, Note, Btn } from "../../components/ui";
import { askNotificationPermission, showNotification } from "../../lib/pwa";

export default function ContactSettings() {
  const me = useAuth();
  const { state, actions } = useStore();
  const mine = state.contacts.filter((c) => c.accountId === me.id);
  const setCh = (c, k, v) => actions.saveContact({ ...c, channels: { ...c.channels, [k]: v } });
  const test = async () => { const p = await askNotificationPermission(); p === "granted" ? showNotification("Smart Guardian", "Test: Ananya R. needs help – open live location") : actions.toast(`Notifications: ${p}`); };
  return (
    <>
      <PageHeader title="Alert settings" subtitle="Choose how you want to be reached for each person who listed you." />
      {mine.length === 0 && <Note tone="warn" title="Not listed yet">Nobody has added you as an emergency contact.</Note>}
      <div className="grid g2">
        {mine.map((c) => {
          const owner = state.accounts.find((a) => a.id === c.ownerId);
          return (
            <Card key={c.id} title={`For ${owner?.name}`} subtitle={`You are her ${c.relation?.toLowerCase() || "contact"} · priority ${c.priority}`}>
              {["sms", "push", "email"].map((k) => <Toggle key={k} label={{ sms: "SMS", push: "Push notification", email: "E-mail" }[k]} checked={c.channels[k]} onChange={(v) => setCh(c, k, v)} />)}
            </Card>
          );
        })}
        <Card title="Test your alerts"><p className="muted small" style={{ marginTop: 0 }}>Make sure the browser shows notifications on this device.</p><Btn icon="bell" variant="ghost" onClick={test}>Send a test notification</Btn></Card>
      </div>
    </>
  );
}
