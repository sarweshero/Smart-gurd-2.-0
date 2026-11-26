import { useState } from "react";
import { useStore, useAuth } from "../../store";
import { Card, PageHeader, Btn, Badge, Modal, Field, Toggle, Avatar, Note } from "../../components/ui";
import { randomId } from "../../lib/format";

const blank = (ownerId, n) => ({ id: randomId("k"), ownerId, accountId: null, name: "", relation: "", phone: "", email: "", priority: n + 1, channels: { sms: true, push: false, email: false }, verified: false });

export default function Contacts() {
  const me = useAuth();
  const { state, actions } = useStore();
  const mine = state.contacts.filter((c) => c.ownerId === me.id).sort((a, b) => a.priority - b.priority);
  const [edit, setEdit] = useState(null);
  const set = (p) => setEdit((e) => ({ ...e, ...p }));
  const ok = edit && edit.name.trim() && /^[+\d][\d\s-]{6,}$/.test(edit.phone.trim());
  const save = () => { actions.saveContact({ ...edit, name: edit.name.trim() }); setEdit(null); };

  return (
    <>
      <PageHeader title="Emergency contacts" subtitle="Contacts are notified in priority order when an SOS fires."
        actions={<Btn icon="plus" onClick={() => setEdit(blank(me.id, mine.length))}>Add contact</Btn>} />
      {mine.length === 0 && <Note tone="warn" title="No contacts yet">Add at least one contact – otherwise an SOS has nobody to notify.</Note>}
      <div className="grid g2">
        {mine.map((c) => (
          <Card key={c.id} title={<span className="row"><Avatar name={c.name} color="#b45309" />{c.name}</span>} subtitle={`${c.relation || "Contact"} · priority ${c.priority}`}
            action={<Badge tone={c.verified ? "green" : "amber"}>{c.verified ? "Verified" : "Not verified"}</Badge>}>
            <dl className="kv"><dt>Phone</dt><dd>{c.phone}</dd><dt>E-mail</dt><dd>{c.email || "—"}</dd>
              <dt>Channels</dt><dd className="row">{Object.entries(c.channels).filter(([, v]) => v).map(([k]) => <Badge key={k}>{k}</Badge>)}</dd></dl>
            <div className="row" style={{ marginTop: ".8rem" }}>
              <Btn size="sm" variant="ghost" onClick={() => setEdit(c)}>Edit</Btn>
              {!c.verified && <Btn size="sm" variant="ghost" onClick={() => actions.saveContact({ ...c, verified: true })}>Send verification</Btn>}
              <Btn size="sm" variant="danger" onClick={() => actions.removeContact(c.id)}>Remove</Btn>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!edit} title={edit && mine.some((c) => c.id === edit.id) ? "Edit contact" : "Add contact"} onClose={() => setEdit(null)}
        footer={<><Btn variant="ghost" onClick={() => setEdit(null)}>Cancel</Btn><Btn disabled={!ok} onClick={save}>Save</Btn></>}>
        {edit && (
          <div className="stack">
            <Field label="Name"><input value={edit.name} onChange={(e) => set({ name: e.target.value })} autoFocus /></Field>
            <Field label="Relationship"><input value={edit.relation} onChange={(e) => set({ relation: e.target.value })} placeholder="Mother, friend, hostel warden…" /></Field>
            <Field label="Phone" hint="Used for SMS alerts"><input value={edit.phone} onChange={(e) => set({ phone: e.target.value })} inputMode="tel" placeholder="+91 98xxx xxxxx" /></Field>
            <Field label="E-mail"><input value={edit.email} onChange={(e) => set({ email: e.target.value })} inputMode="email" /></Field>
            <Field label="Priority"><input type="number" min="1" max="9" value={edit.priority} onChange={(e) => set({ priority: +e.target.value || 1 })} /></Field>
            {["sms", "push", "email"].map((k) => <Toggle key={k} label={{ sms: "SMS (Twilio)", push: "Push (FCM)", email: "E-mail" }[k]} checked={edit.channels[k]} onChange={(v) => set({ channels: { ...edit.channels, [k]: v } })} />)}
          </div>
        )}
      </Modal>
    </>
  );
}
