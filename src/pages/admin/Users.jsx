import { useState } from "react";
import { useStore } from "../../store";
import { Card, PageHeader, Btn, Badge, Table, Modal, Field, Segmented, Avatar } from "../../components/ui";
import { ROLE_LABEL, fmtDateTime, randomId } from "../../lib/format";

export default function Users() {
  const { state, actions } = useStore();
  const [q, setQ] = useState(""); const [role, setRole] = useState("all"); const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", role: "user", city: "Coimbatore" });
  const rows = state.accounts.filter((a) => (role === "all" || a.role === role) && (a.name + a.email).toLowerCase().includes(q.toLowerCase()));
  const create = () => {
    actions.addAccount({ id: randomId("x"), role: f.role, name: f.name.trim(), email: f.email.trim(), password: null, phone: "", status: "active", joined: new Date().toISOString().slice(0, 10), lastActive: new Date().toISOString().slice(0, 19), city: f.city, consent: { location: true, motion: true, retentionDays: 30 }, color: "#0f766e" });
    setOpen(false); setF({ name: "", email: "", role: "user", city: "Coimbatore" });
  };
  return (
    <>
      <PageHeader title="Users & accounts" subtitle="Role-based accounts. Suspending blocks sign-in immediately." actions={<Btn icon="plus" onClick={() => setOpen(true)}>Add account</Btn>} />
      <Card pad={false}>
        <div className="row" style={{ padding: ".8rem 1rem", flexWrap: "wrap" }}>
          <input placeholder="Search name or e-mail" aria-label="Search accounts" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 180 }} />
          <Segmented label="Role filter" value={role} onChange={setRole} options={[{ value: "all", label: "All" }, ...Object.keys(ROLE_LABEL).map((r) => ({ value: r, label: ROLE_LABEL[r] }))]} />
        </div>
        <Table rows={rows} empty="No accounts match."
          columns={[{ key: "name", label: "Account", render: (r) => <span className="row"><Avatar name={r.name} color={r.color} size={30} /><span><b>{r.name}</b><span className="muted small block">{r.email}</span></span></span> },
            { key: "role", label: "Role", render: (r) => <Badge tone="blue">{ROLE_LABEL[r.role]}</Badge> }, { key: "city", label: "City" },
            { key: "lastActive", label: "Last active", render: (r) => fmtDateTime(r.lastActive) },
            { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "active" ? "green" : "red"}>{r.status}</Badge> },
            { key: "a", label: "", render: (r) => r.role === "admin" ? null : <Btn size="sm" variant="ghost" onClick={() => actions.setAccountStatus(r.id, r.status === "active" ? "suspended" : "active")}>{r.status === "active" ? "Suspend" : "Reactivate"}</Btn> }]} />
      </Card>
      <Modal open={open} title="Add account" onClose={() => setOpen(false)} footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Cancel</Btn><Btn disabled={!f.name.trim() || !/\S+@\S+\.\S+/.test(f.email)} onClick={create}>Create</Btn></>}>
        <div className="stack">
          <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="E-mail"><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Role"><select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{Object.keys(ROLE_LABEL).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></Field>
          <Field label="City"><input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
        </div>
      </Modal>
    </>
  );
}
