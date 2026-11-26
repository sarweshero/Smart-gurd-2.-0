import { useEffect, useState } from "react";
import mock from "../../data/mock.json";
import { useStore } from "../../store";
import { Card, Icon, Badge, Note, Btn } from "../../components/ui";
import { MapView } from "../../components/charts";
import { navigate } from "../../router";
import { accountById, fmtTime } from "../../lib/format";

/* Public live-location page – what a contact opens from the SMS link. No login needed. */
export default function LiveLink({ token }) {
  const { state } = useStore();
  const sos = state.activeSos && state.activeSos.token === token ? state.activeSos : null;
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  if (!sos) {
    return (
      <div className="content" style={{ maxWidth: 520, margin: "10vh auto" }}>
        <Card title="Link expired or not found">
          <p className="muted">Live-location links expire after {state.config.linkExpiryHours} hours or when the user marks herself safe. This is the privacy-by-design behaviour from the paper.</p>
          <Btn onClick={() => navigate("/")}>Back to Smart Guardian</Btn>
        </Card>
      </div>
    );
  }
  const owner = accountById(sos.userId);
  const left = Math.max(0, Math.round((new Date(sos.expiresAt) - now) / 1000));
  const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  const last = sos.trail.at(-1);
  return (
    <div className="content" style={{ maxWidth: 720 }}>
      <div className="hero-banner" style={{ background: "linear-gradient(135deg,#b91c1c,#7f1d1d)", marginBottom: "1rem" }}>
        <div className="row"><Icon name="alert" /><strong>{owner.name} may need help</strong><Badge tone="red">LIVE</Badge></div>
        <span style={{ color: "#fecaca" }}>Started {fmtTime(sos.startedAt)} · link expires in {h}h {String(m).padStart(2, "0")}m {String(s).padStart(2, "0")}s</span>
      </div>
      <div className="stack">
        <MapView trail={sos.trail} height={340} label="Live location (demo)" />
        <Card title="Details">
          <dl className="kv">
            <dt>Trigger</dt><dd>{sos.trigger === "manual" ? "Manual SOS" : "Check-in not answered"}</dd>
            <dt>Last update</dt><dd>{last ? `tick ${sos.trail.length}, risk score ${last.score?.toFixed?.(2) ?? "—"}` : "waiting for first location"}</dd>
            <dt>Phone</dt><dd>{owner.phone}</dd>
          </dl>
          <div className="row" style={{ marginTop: ".8rem" }}>
            <a className="btn btn-danger" href={`tel:${owner.phone.replace(/\s/g, "")}`}><Icon name="phone" size={18} />Call {owner.name.split(" ")[0]}</a>
            <a className="btn btn-ghost" href="tel:112"><Icon name="phone" size={18} />Call 112</a>
          </div>
        </Card>
        <Note>Only the location trail for this alert is shown. No audio or video is captured by Smart Guardian.</Note>
      </div>
    </div>
  );
}
