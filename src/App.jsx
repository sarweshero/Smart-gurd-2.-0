import { useEffect, useState } from "react";
import mock from "./data/mock.json";
import { useStore, useAuth } from "./store";
import { useRoute, match, navigate, Link } from "./router";
import { Icon, Toast, Avatar, Btn, useOnline } from "./components/ui";
import { useInstall } from "./lib/pwa";
import { ROLE_LABEL, cx } from "./lib/format";
import Login from "./pages/shared/Login";
import Project from "./pages/shared/Project";
import LiveLink from "./pages/shared/LiveLink";
import UserHome from "./pages/user/Home";
import Monitor from "./pages/user/Monitor";
import Contacts from "./pages/user/Contacts";
import History from "./pages/user/History";
import Privacy from "./pages/user/Privacy";
import ContactInbox from "./pages/contact/Inbox";
import ContactSettings from "./pages/contact/Settings";
import AdminOverview from "./pages/admin/Overview";
import AdminUsers from "./pages/admin/Users";
import AdminIncidents from "./pages/admin/Incidents";
import AdminNotifications from "./pages/admin/Notifications";
import AdminSystem from "./pages/admin/System";
import AdminConfig from "./pages/admin/Config";
import AdminAudit from "./pages/admin/Audit";
import MlModels from "./pages/ml/Models";
import MlSimulator from "./pages/ml/Simulator";
import MlFeatures from "./pages/ml/Features";
import MlCalibration from "./pages/ml/Calibration";
import MlPolicy from "./pages/ml/Policy";
import MlAnalysis from "./pages/ml/Analysis";
import MlExplain from "./pages/ml/Explain";

const NAV = {
  user: [
    { to: "/user", label: "Home", icon: "home" }, { to: "/user/monitor", label: "Live monitor", icon: "pulse" },
    { to: "/user/contacts", label: "Contacts", icon: "users" }, { to: "/user/history", label: "History", icon: "clock" }, { to: "/user/privacy", label: "Privacy", icon: "lock" },
  ],
  contact: [
    { to: "/contact", label: "Alerts", icon: "bell" }, { to: "/contact/settings", label: "Preferences", icon: "sliders" },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: "grid" }, { to: "/admin/incidents", label: "Incidents", icon: "alert" }, { to: "/admin/users", label: "Users", icon: "users" },
    { to: "/admin/notifications", label: "Notifications", icon: "bell" }, { to: "/admin/system", label: "System", icon: "server" },
    { to: "/admin/config", label: "Configuration", icon: "sliders" }, { to: "/admin/audit", label: "Privacy & audit", icon: "lock" },
  ],
  ml: [
    { to: "/ml", label: "Models", icon: "cpu" }, { to: "/ml/simulator", label: "Scenario simulator", icon: "flask" }, { to: "/ml/features", label: "Features", icon: "list" },
    { to: "/ml/calibration", label: "Calibration & thresholds", icon: "target" }, { to: "/ml/policy", label: "Alert policy", icon: "shield" },
    { to: "/ml/analysis", label: "Analysis", icon: "chart" }, { to: "/ml/explain", label: "Explanations", icon: "bulb" },
  ],
};
const PROJECT_NAV = { to: "/project", label: "About the project", icon: "info" };

const ROUTES = [
  { p: "/user", roles: ["user"], el: UserHome }, { p: "/user/monitor", roles: ["user"], el: Monitor }, { p: "/user/contacts", roles: ["user"], el: Contacts },
  { p: "/user/history", roles: ["user"], el: History }, { p: "/user/history/:id", roles: ["user"], el: History }, { p: "/user/privacy", roles: ["user"], el: Privacy },
  { p: "/contact", roles: ["contact"], el: ContactInbox }, { p: "/contact/alert/:id", roles: ["contact"], el: ContactInbox }, { p: "/contact/settings", roles: ["contact"], el: ContactSettings },
  { p: "/admin", roles: ["admin"], el: AdminOverview }, { p: "/admin/users", roles: ["admin"], el: AdminUsers }, { p: "/admin/incidents", roles: ["admin"], el: AdminIncidents },
  { p: "/admin/incidents/:id", roles: ["admin"], el: AdminIncidents }, { p: "/admin/notifications", roles: ["admin"], el: AdminNotifications },
  { p: "/admin/system", roles: ["admin"], el: AdminSystem }, { p: "/admin/config", roles: ["admin"], el: AdminConfig }, { p: "/admin/audit", roles: ["admin"], el: AdminAudit },
  { p: "/ml", roles: ["ml"], el: MlModels }, { p: "/ml/simulator", roles: ["ml"], el: MlSimulator }, { p: "/ml/features", roles: ["ml"], el: MlFeatures },
  { p: "/ml/calibration", roles: ["ml"], el: MlCalibration }, { p: "/ml/policy", roles: ["ml"], el: MlPolicy }, { p: "/ml/analysis", roles: ["ml"], el: MlAnalysis }, { p: "/ml/explain", roles: ["ml"], el: MlExplain },
  { p: "/project", roles: ["user", "contact", "admin", "ml"], el: Project }, { p: "/project/:tab", roles: ["user", "contact", "admin", "ml"], el: Project },
];
const HOME = { user: "/user", contact: "/contact", admin: "/admin", ml: "/ml" };

export default function App() {
  const { path } = useRoute();
  const auth = useAuth();
  const { state } = useStore();

  // public live-location link, works without logging in (what a contact receives by SMS)
  const live = match("/l/:token", path);
  if (live) return <><LiveLink token={live.token} /><Toast toast={state.toast} /></>;

  if (!auth) return <><Login /><Toast toast={state.toast} /></>;

  let hit = null, params = {};
  for (const r of ROUTES) { const m = match(r.p, path); if (m) { hit = r; params = m; break; } }
  if (!hit || !hit.roles.includes(auth.role)) {
    if (path !== HOME[auth.role]) setTimeout(() => navigate(HOME[auth.role]), 0);
    return null;
  }
  const Page = hit.el;
  return <Shell auth={auth} path={path}><Page params={params} /></Shell>;
}

function Shell({ auth, path, children }) {
  const { state, actions } = useStore();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const online = useOnline();
  const inst = useInstall();
  const nav = NAV[auth.role];
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { if (!menu) return; const f = () => setMenu(false); setTimeout(() => window.addEventListener("click", f, { once: true }), 0); return () => window.removeEventListener("click", f); }, [menu]);

  const isOn = (to) => (to === HOME[auth.role] ? path === to : path.startsWith(to));
  const sos = state.activeSos;
  const sosOwner = sos && state.accounts.find((a) => a.id === sos.userId);

  return (
    <div className="shell">
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={cx("side", open && "open")} aria-label="Main navigation">
        <div className="brand"><span className="logo"><Icon name="shield" size={20} stroke={2.2} /></span>Smart Guardian</div>
        <div className="nav-title">{ROLE_LABEL[auth.role]}</div>
        <nav className="nav">{nav.map((n) => <Link key={n.to} to={n.to} className={isOn(n.to) ? "on" : ""}><Icon name={n.icon} size={18} />{n.label}</Link>)}</nav>
        <div className="nav-title">Project</div>
        <nav className="nav"><Link to={PROJECT_NAV.to} className={path.startsWith("/project") ? "on" : ""}><Icon name={PROJECT_NAV.icon} size={18} />{PROJECT_NAV.label}</Link></nav>
        <div className="side-foot">Phase II prototype · seeded demo data<br />{mock.meta.institution}</div>
      </aside>
      <div className="main">
        {!online && <div className="offline-bar">You are offline – the demo keeps working from the cached app and saved data.</div>}
        {sos && auth.role !== "user" && (
          <div className="offline-bar" style={{ background: "#b91c1c", cursor: "pointer" }} onClick={() => navigate(auth.role === "contact" ? `/contact/alert/${sos.id}` : auth.role === "admin" ? `/admin/incidents/${sos.id}` : "/project")}>
            ● SOS ACTIVE – {sosOwner?.name} · tap to open live view
          </div>
        )}
        <header className="top">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <span className="title hide-s">{nav.find((n) => isOn(n.to))?.label || (path.startsWith("/project") ? "About the project" : "")}</span>
          <span className="sp" />
          <span className="badge tone-green hide-s"><Icon name="wifi" size={13} />{online ? "Online" : "Offline"}</span>
          {inst.can && <Btn size="sm" variant="ghost" icon="download" onClick={() => inst.install()}>Install app</Btn>}
          <div className="rel" onClick={(e) => e.stopPropagation()}>
            <button className="row" style={{ background: "none", border: 0 }} onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}>
              <Avatar name={auth.name} color={auth.color} size={34} /><span className="hide-s" style={{ fontWeight: 600 }}>{auth.name}</span>
            </button>
            {menu && (
              <div className="menu" role="menu">
                <div className="sep">Switch demo role</div>
                {["user", "contact", "admin", "ml"].map((r) => (
                  <button key={r} role="menuitem" onClick={() => { const a = actions.loginRole(r); navigate(HOME[r]); setMenu(false); actions.toast(`Now viewing as ${a.name}`); }}>
                    <Icon name="swap" size={16} />{ROLE_LABEL[r]}{r === auth.role && <span className="badge tone-green">current</span>}
                  </button>
                ))}
                <div className="sep">Account</div>
                <button role="menuitem" onClick={() => actions.resetDemo()}><Icon name="swap" size={16} />Reset demo data</button>
                <button role="menuitem" onClick={() => { actions.logout(); navigate("/"); }}><Icon name="logout" size={16} />Log out</button>
              </div>
            )}
          </div>
        </header>
        <main className="content" id="main">{children}</main>
        {(auth.role === "user" || auth.role === "contact") && (
          <nav className="bottom-nav" aria-label="Quick navigation">
            {nav.map((n) => <Link key={n.to} to={n.to} className={isOn(n.to) ? "on" : ""}><Icon name={n.icon} size={20} />{n.label.split(" ")[0]}</Link>)}
            <Link to="/project" className={path.startsWith("/project") ? "on" : ""}><Icon name="info" size={20} />About</Link>
          </nav>
        )}
      </div>
      <Toast toast={state.toast} />
    </div>
  );
}
