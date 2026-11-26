import { useStore } from "../../store";
import { Card, PageHeader, Badge, Table, Btn } from "../../components/ui";
import { fmtDateTime, accountById } from "../../lib/format";

export default function Audit() {
  const { state, actions } = useStore();
  return (
    <>
      <PageHeader title="Privacy & audit" subtitle="Data-subject requests and an append-only log of admin and system actions." />
      <Card title="Privacy requests" pad={false}>
        <Table rows={state.privacyRequests} empty="No requests." columns={[{ key: "id", label: "ID" }, { key: "u", label: "User", render: (r) => accountById(r.userId)?.name }, { key: "type", label: "Request" }, { key: "at", label: "Sent", render: (r) => fmtDateTime(r.at) },
          { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "pending" ? "amber" : r.status === "approved" ? "green" : "gray"}>{r.status}</Badge> },
          { key: "a", label: "", render: (r) => r.status === "pending" ? <span className="row"><Btn size="sm" onClick={() => actions.resolvePrivacy(r.id, "approved")}>Approve</Btn><Btn size="sm" variant="ghost" onClick={() => actions.resolvePrivacy(r.id, "rejected")}>Reject</Btn></span> : null }]} />
      </Card>
      <div style={{ height: "1rem" }} />
      <Card title="Audit log" pad={false}>
        <Table dense rows={state.audit.slice(0, 60)} columns={[{ key: "at", label: "Time", render: (r) => fmtDateTime(r.at) }, { key: "actor", label: "Actor" }, { key: "action", label: "Action" }, { key: "target", label: "Target" }]} />
      </Card>
    </>
  );
}
