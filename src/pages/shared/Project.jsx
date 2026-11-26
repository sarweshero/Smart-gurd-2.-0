import mock from "../../data/mock.json";
import { Card, PageHeader, Tabs, Table, Badge, Note, Icon, Stat } from "../../components/ui";
import { StateMachine, HBars } from "../../components/charts";
import { navigate } from "../../router";

const TABS = [
  { value: "overview", label: "Pitch & phases" }, { value: "architecture", label: "Architecture" },
  { value: "research", label: "Compared with other work" }, { value: "limits", label: "Limits & next steps" },
];

export default function Project({ params }) {
  const tab = TABS.some((t) => t.value === params.tab) ? params.tab : "overview";
  return (
    <>
      <PageHeader title="Smart Guardian 2.0" subtitle="Validated and explainable two-stage alerting for women’s safety · Phase II" />
      <Tabs tabs={TABS} value={tab} onChange={(v) => navigate(`/project/${v}`)} />
      {tab === "overview" && <Overview />}
      {tab === "architecture" && <Architecture />}
      {tab === "research" && <Research />}
      {tab === "limits" && <Limits />}
    </>
  );
}

function Overview() {
  const p1 = mock.phase1;
  return (
    <div className="stack">
      <Card title="Our pitch">
        <p>Smart Guardian is a <b>software-only women’s safety platform</b>. It combines a normal SOS button and live-location sharing with a machine-learning service that scores how risky a situation looks from ordinary phone signals. When the score is elevated, the user gets a short <b>check-in prompt</b>; emergency contacts are notified only if she does not cancel.</p>
        <div className="grid g3">
          <Stat icon="zap" label="False alarms, direct alert → 15 s check-in" value="9.6% → 1.4%" tone="blue" hint="simulated benign sessions" />
          <Stat icon="alert" label="Missed threats, same change" value="1.4% → 11.2%" tone="red" hint="assumes 10% cancel rate" />
          <Stat icon="target" label="Best simulated ROC-AUC" value="0.964" hint="Phase 1: 0.7445" />
        </div>
      </Card>
      <Card title="Why it is needed">
        <div className="grid g3">
          {mock.stats.map((s) => <Stat key={s.label} icon="info" value={s.value} label={s.label} hint={s.source} />)}
        </div>
        <div className="grid g3" style={{ marginTop: "1rem" }}>
          <div className="fact"><Icon name="alert" /><span><b>Manual triggers fail</b> when the user is surprised, restrained or afraid to move.</span></div>
          <div className="fact"><Icon name="bell" /><span><b>Automatic alerts raise false alarms</b>, and contacts learn to ignore them.</span></div>
          <div className="fact"><Icon name="chart" /><span><b>Claims need evidence</b> – every claim is tested with a reproducible experiment.</span></div>
        </div>
      </Card>
      <div className="grid g2">
        <Card title="Phase 1 – what we built" subtitle="Concept and first experiment">
          <p>{p1.summary}</p>
          <h4>Pros</h4><ul>{p1.pros.map((x) => <li key={x}>{x}</li>)}</ul>
          <h4>Cons / issues</h4><ul>{p1.cons.map((x) => <li key={x}>{x}</li>)}</ul>
        </Card>
        <Card title="Phase 2 – what changed" subtitle="Measured, calibrated, explained">
          <ul>
            <li>Seeded scenario simulator (4 threat + 6 benign scenarios)</li>
            <li>10 sliding-window features added to 10 snapshot features</li>
            <li>5 classifiers compared on 5 datasets, with calibration</li>
            <li>Cost-based thresholds instead of hand-picked ones</li>
            <li>Monte Carlo test of two-stage vs direct alerting</li>
            <li>Ablation, noise tests, explanations and latency</li>
            <li>Backend redesigned on FastAPI with a separate scoring service</li>
          </ul>
        </Card>
      </div>
      <Card title="How Phase 1 issues were resolved in Phase 2" pad={false}>
        <Table columns={[{ key: "issue", label: "Phase 1 issue", width: 190 }, { key: "fix", label: "Phase 2 fix" }, { key: "result", label: "Result (simulated)", width: 250 }]} rows={mock.issuesFixes} />
      </Card>
      <Card title="Demo guide – try this flow">
        <ol className="stack gap-s" style={{ margin: 0, paddingLeft: "1.2rem" }}>
          <li><b>User</b> → Live monitor → pick “Route detour” → a 15 s check-in appears → tap <i>I’m safe</i>. A false alarm is absorbed.</li>
          <li>Pick “Night walk with growing route deviation” and choose <i>Ignore prompts</i> → the check-in expires → SOS goes to contacts.</li>
          <li>Switch role (top-right menu) to <b>Emergency contact</b> → open the live alert, see the trail and acknowledge.</li>
          <li>Switch to <b>Admin</b> → Incidents shows the same SOS; Configuration changes the thresholds; Notifications shows the SMS / push / e-mail log.</li>
          <li>Switch to <b>ML engineer</b> → models, calibration, thresholds, policy comparison, ablation and explanations from the paper.</li>
        </ol>
      </Card>
    </div>
  );
}

function Architecture() {
  const box = (x, y, w, h, t, s, c = "#0f766e") => (
    <g><rect x={x} y={y} width={w} height={h} rx="12" fill="#fff" stroke={c} strokeWidth="2" /><text x={x + w / 2} y={y + 22} textAnchor="middle" className="sm-t">{t}</text>
      {s.split("|").map((l, i) => <text key={i} x={x + w / 2} y={y + 40 + i * 14} textAnchor="middle" className="sm-s">{l}</text>)}</g>
  );
  const ar = (x1, y1, x2, y2, d) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="1.6" markerEnd="url(#ah)" strokeDasharray={d ? "4 3" : undefined} />;
  return (
    <div className="stack">
      <Card title="System architecture" subtitle="Phase 2 design (paper Fig. 1). The services are a design; this app simulates them in the browser.">
        <svg viewBox="0 0 760 330" className="chart" role="img" aria-label="Architecture diagram">
          <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#64748b" /></marker></defs>
          {box(10, 120, 130, 80, "Client PWA", "React + Vite|sensor ticks, SOS,|check-in prompt", "#2563eb")}
          {box(200, 40, 210, 130, "FastAPI backend", "Auth · contacts|SOS lifecycle|Alert orchestrator|(state machine)|Pydantic schemas")}
          {box(200, 210, 210, 80, "Scoring service", "Feature extraction (20)|calibrated model → score", "#7c3aed")}
          {box(470, 20, 150, 60, "Redis", "window of recent ticks", "#d97706")}
          {box(470, 100, 150, 70, "PostgreSQL + PostGIS", "users · contacts · SOS|location trail", "#d97706")}
          {box(470, 200, 150, 90, "Notifications", "Twilio SMS|Firebase push|e-mail fallback", "#dc2626")}
          {box(660, 200, 90, 90, "Contacts", "live-location|link that|expires", "#15803d")}
          {ar(140, 160, 200, 120)}{ar(305, 170, 305, 210)}{ar(410, 70, 470, 50)}{ar(410, 120, 470, 130)}{ar(410, 150, 470, 235)}{ar(620, 245, 660, 245)}{ar(200, 150, 140, 175, true)}
        </svg>
        <p className="muted small">The scoring service is a separate process so a model can be retrained and replaced without touching the API. Feature code from the experiments runs unchanged inside it.</p>
      </Card>
      <Card title="Two-stage alert state machine" subtitle="Paper Fig. 2 · thresholds and windows are editable by the Admin">
        <StateMachine />
        <ul className="small">
          <li>Score p is calibrated; two thresholds map it to LOW, CHECK-IN and HIGH.</li>
          <li>CHECK-IN starts a 15-second window, HIGH a 5-second window (the adaptive policy).</li>
          <li>Cancel → monitoring resumes. Timeout → SOS goes to contacts. Manual SOS works in every state.</li>
        </ul>
      </Card>
      <Card title="Modules in this prototype" pad={false}>
        <Table columns={[{ key: "m", label: "Module", width: 220 }, { key: "w", label: "Where to find it" }, { key: "s", label: "Paper section", width: 130 }]} rows={[
          { m: "SOS and live location", w: "User → Home / Live monitor; Contact → Alerts; public live link", s: "IV-B" },
          { m: "Scenario simulator (4 threat, 6 benign)", w: "ML → Scenario simulator; User → Live monitor", s: "IV-C" },
          { m: "20 features (10 snapshot + 10 window)", w: "ML → Features", s: "IV-D" },
          { m: "5 models, calibration", w: "ML → Models, Calibration & thresholds", s: "IV-E, VI-A/B" },
          { m: "Cost-based thresholds", w: "ML → Calibration & thresholds; Admin → Configuration", s: "IV-F, VI-C" },
          { m: "Alert policy simulation", w: "ML → Alert policy", s: "IV-G, VI-E" },
          { m: "Ablation, robustness, importance, latency", w: "ML → Analysis", s: "VI-F/G/H" },
          { m: "Explanations", w: "ML → Explanations; User → History detail", s: "IV-H, VI-G" },
          { m: "Notifications and logs", w: "Admin → Notifications", s: "IV-A" },
          { m: "Privacy by design (consent, retention, expiring links, export/delete)", w: "User → Privacy; Admin → Privacy & audit", s: "VIII" },
          { m: "Services and model registry", w: "Admin → System", s: "IV-A, V" },
        ]} />
      </Card>
    </div>
  );
}

function Research() {
  return (
    <div className="stack">
      <Card title="Comparison with related systems" subtitle="Paper Table II. Metrics come from different datasets and tasks and are not comparable." pad={false}>
        <table className="table matrix">
          <thead><tr><th>System</th><th>Hardware</th><th>Trigger</th><th>False-positive handling</th><th>Reported metric</th></tr></thead>
          <tbody>{mock.literature.map((r) => <tr key={r.system} className={r.ours ? "ours" : ""}><td>{r.system}</td><td>{r.hardware}</td><td>{r.trigger}</td><td>{r.fp}</td><td>{r.metric}</td></tr>)}</tbody>
        </table>
      </Card>
      <Card title="How we are different">
        <ul className="stack gap-s" style={{ margin: 0, paddingLeft: "1.1rem" }}>
          <li><b>A measured confirmation stage.</b> Most work alerts straight from a model score; we simulate the policy and report what it gains and costs.</li>
          <li><b>Probabilities you can trust.</b> Calibrated scores and thresholds derived from a stated cost ratio.</li>
          <li><b>Hard evidence, not easy.</b> The simulator includes benign look-alikes and 3% label noise, repeated on five seeded datasets.</li>
          <li><b>Software-only and low-rate.</b> No wearable and no continuous audio or video; sensors sampled every 10 s.</li>
          <li><b>Explainable and failure-tested.</b> Ablation, noise robustness, importance, per-alert explanation, latency.</li>
          <li><b>Honest limits.</b> All results are simulated; the check-in benefit depends on an assumed cancel rate.</li>
        </ul>
        <Note tone="warn" title="What is not unique">Phone-only automatic detection and confirm-or-escalate steps exist in other work. Our contribution is the measured, calibrated and cost-aware version of that idea.</Note>
      </Card>
      <Card title="Design properties and what was shown" subtitle="Paper Table VIII" pad={false}>
        <Table columns={[{ key: "property", label: "Property", width: 220 }, { key: "benefit", label: "Intended benefit" }, { key: "status", label: "Status after Phase 2", width: 240, render: (r) => <Badge tone={/Measured|Shown|tested/.test(r.status) ? "green" : "gray"}>{r.status}</Badge> }]} rows={mock.marketProps} />
      </Card>
    </div>
  );
}

function Limits() {
  return (
    <div className="stack">
      <Note tone="warn" title="Read this first">{mock.meta.note}</Note>
      <div className="grid g2">
        <Card title="Limitations and ethics"><ul className="stack gap-s" style={{ margin: 0, paddingLeft: "1.1rem" }}>{mock.limitations.map((l) => <li key={l}>{l}</li>)}</ul></Card>
        <Card title="Future work"><ul className="stack gap-s" style={{ margin: 0, paddingLeft: "1.1rem" }}>{mock.futureWork.map((l) => <li key={l}>{l}</li>)}</ul></Card>
      </div>
      <Card title="Dataset used in the paper's experiments">
        <dl className="kv">
          <dt>Sessions per dataset</dt><dd>{mock.meta.dataset.sessions.toLocaleString()} (about {mock.meta.dataset.threatShare}% threat)</dd>
          <dt>Session window</dt><dd>{mock.meta.dataset.ticks} ticks × {mock.meta.dataset.tickSeconds} s = 2 minutes</dd>
          <dt>Label noise</dt><dd>{mock.meta.dataset.labelNoise}% of labels flipped at random</dd>
          <dt>Seeds</dt><dd>{mock.meta.dataset.seeds.join(", ")}</dd>
          <dt>Split</dt><dd>{mock.meta.dataset.split} (train / validation / test), stratified</dd>
        </dl>
      </Card>
    </div>
  );
}
