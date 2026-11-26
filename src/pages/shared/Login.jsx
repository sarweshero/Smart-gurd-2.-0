import { useState } from "react";
import mock from "../../data/mock.json";
import { useStore } from "../../store";
import { navigate } from "../../router";
import { Btn, Field, Icon, Note } from "../../components/ui";

const HOME = { user: "/user", contact: "/contact", admin: "/admin", ml: "/ml" };
const ROLES = [
  { role: "user", icon: "user", title: "User", sub: "Monitor, SOS, contacts, history" },
  { role: "contact", icon: "bell", title: "Emergency contact", sub: "Receive alerts, live location" },
  { role: "admin", icon: "grid", title: "Admin", sub: "Incidents, users, config, audit" },
  { role: "ml", icon: "cpu", title: "ML engineer", sub: "Models, calibration, analysis" },
];

export default function Login() {
  const { actions } = useStore();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const r = actions.login(email, pw);
    if (!r.ok) return setErr(r.error);
    navigate(HOME[r.account.role]);
  };
  const quick = (role) => { const a = actions.loginRole(role); navigate(HOME[role]); actions.toast(`Signed in as ${a.name}`, "ok"); };

  return (
    <div className="login">
      <section className="login-hero">
        <div className="brand" style={{ padding: 0 }}><span className="logo"><Icon name="shield" size={20} stroke={2.2} /></span>Smart Guardian 2.0</div>
        <h1>Validated and explainable two-stage alerting for women’s safety</h1>
        <p style={{ color: "#d3ece8", maxWidth: 520 }}>A software-only safety platform: automatic risk scoring from ordinary phone signals, a short check-in before contacts are alerted, and results you can measure.</p>
        <ul>
          <li>Two-stage alert: monitor → check-in → SOS</li>
          <li>Calibrated scores and cost-based thresholds</li>
          <li>Explanations, privacy-by-design, works offline as a PWA</li>
        </ul>
        <p className="small" style={{ color: "#9fcdc7" }}>{mock.meta.institution} · {mock.meta.team}</p>
      </section>
      <section className="login-form">
        <div className="login-box">
          <div><h2>Sign in</h2><p className="muted">Demo build – all data is seeded and stays in this browser.</p></div>
          <div>
            <p className="small muted" style={{ marginBottom: ".4rem" }}>One-tap demo access</p>
            <div className="role-grid">
              {ROLES.map((r) => (
                <button key={r.role} className="role-btn" onClick={() => quick(r.role)}><b><Icon name={r.icon} size={17} />{r.title}</b><span>{r.sub}</span></button>
              ))}
            </div>
          </div>
          <div className="divider" />
          <form onSubmit={submit} className="stack gap-s" aria-label="Sign in form">
            <Field label="E-mail"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ananya@demo.sg" autoComplete="username" required /></Field>
            <Field label="Password"><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="demo123" autoComplete="current-password" required /></Field>
            {err && <Note tone="danger">{err}</Note>}
            <Btn type="submit">Sign in</Btn>
          </form>
          <Note title="Demo accounts (password demo123)">
            ananya@demo.sg (user) · meera@demo.sg (contact) · admin@demo.sg · ml@demo.sg
          </Note>
        </div>
      </section>
    </div>
  );
}
