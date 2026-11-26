import { useState } from "react";
import mock from "../../data/mock.json";
import { useStore } from "../../store";
import { useSim } from "../../sim";
import { Card, PageHeader, Btn, Badge, LevelBadge, Segmented, Note, Icon, Stat } from "../../components/ui";
import { Gauge, MapView, StateMachine } from "../../components/charts";
import { HoldButton, ScoreChart, scenarioScores, ExplainBars } from "../../components/extra";
import { levelFor, scenarioById, cx } from "../../lib/format";

export default function Monitor() {
  const { state } = useStore();
  const { sim, start, stop, setSpeed, setAuto, cancel, sosNow, markSafe } = useSim();
  const [pick, setPick] = useState(sim.scenarioId || "detour");
  const [auto, setAutoLocal] = useState(sim.auto || "manual");
  const [speed, setSpeedLocal] = useState(sim.speed || 1);
  const running = sim.status !== "idle";
  const sc = scenarioById(sim.scenarioId || pick);
  const last = sim.history.at(-1);
  const tickData = sim.tick > 0 && sim.scenarioId ? scenarioById(sim.scenarioId).ticks[sim.tick - 1] : null;
  const score = last?.score ?? 0.06;
  const level = levelFor(score, state.config);
  const trail = sim.scenarioId ? scenarioById(sim.scenarioId).path.slice(0, Math.max(sim.tick, 1)).map((p, i) => ({ ...p, score: sim.history[i]?.score })) : [];
  const sosActive = !!state.activeSos;

  return (
    <>
      <PageHeader title="Live monitor" subtitle="Replay a scenario through the two-stage alert. 1 tick = 10 s of the paper’s 2-minute session window." />
      <div className="grid g-wide">
        <div className="stack">
          <Card title="1. Choose a scenario" subtitle="Four threat and six benign scenarios from the paper’s simulator">
            <div className="grid g-auto" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
              {mock.scenarios.map((s) => (
                <button key={s.id} className={cx("sc-card", pick === s.id && "on")} disabled={running} onClick={() => setPick(s.id)} aria-pressed={pick === s.id}>
                  <span className="row between"><b style={{ fontSize: ".88rem" }}>{s.name}</b></span>
                  <span className="row"><Badge tone={s.type === "threat" ? "red" : "green"}>{s.type}</Badge>{s.lookalike && <Badge tone="amber">look-alike: {s.lookalike}</Badge>}</span>
                </button>
              ))}
            </div>
            <p className="muted small" style={{ marginTop: ".7rem" }}>{scenarioById(pick).blurb}</p>
            <div className="row" style={{ gap: "1.2rem", marginTop: ".5rem" }}>
              <div><div className="small muted">When a prompt appears</div>
                <Segmented label="Auto response" value={auto} onChange={(v) => { setAutoLocal(v); setAuto(v); }} options={[{ value: "manual", label: "I answer" }, { value: "ignore", label: "Ignore (timeout)" }, { value: "cancel", label: "Auto-cancel" }]} /></div>
              <div><div className="small muted">Speed</div>
                <Segmented label="Speed" value={speed} onChange={(v) => { setSpeedLocal(v); setSpeed(v); }} options={[{ value: 1, label: "1×" }, { value: 2, label: "2×" }, { value: 4, label: "4×" }]} /></div>
            </div>
            <div className="row" style={{ marginTop: ".9rem" }}>
              {!running || sim.status === "done" ? <Btn icon="play" onClick={() => start(pick, auto, speed)}>Start monitoring</Btn> : <Btn variant="ghost" icon="stop" onClick={stop}>Stop and reset</Btn>}
              <Badge tone={sim.status === "sos" ? "red" : sim.status === "prompt" ? "amber" : sim.status === "idle" ? "gray" : "green"}>{sim.status === "prompt" ? "CHECK-IN PROMPT" : sim.status.toUpperCase()}</Badge>
              <span className="muted small">Tick {sim.tick} / {mock.config.windowTicks}</span>
            </div>
          </Card>
          <Card title="2. Risk score" subtitle={running ? sc.name : "Select a scenario and press start"}>
            <ScoreChart points={sim.history.map((h) => h.score)} full={running ? scenarioScores(sim.scenarioId) : null} />
          </Card>
          <Card title="Alert state machine" subtitle="Highlights the current state">
            <StateMachine active={sim.status === "sos" ? "SOS" : sim.status === "prompt" ? sim.prompt?.level : running ? "LOW" : null} />
          </Card>
        </div>
        <div className="stack">
          <Card title="Now">
            <Gauge score={score} low={state.config.low} high={state.config.high} level={level} />
            <div className="center"><LevelBadge level={level} /></div>
            <dl className="kv" style={{ marginTop: ".8rem", gridTemplateColumns: "120px 1fr" }}>
              <dt>Speed</dt><dd>{tickData ? `${tickData.speed.toFixed(1)} km/h` : "—"}</dd>
              <dt>Accel. variance</dt><dd>{tickData ? tickData.accel.toFixed(2) : "—"}</dd>
              <dt>Route deviation</dt><dd>{tickData ? `${tickData.dev.toFixed(2)} km` : "—"}</dd>
            </dl>
          </Card>
          <Card title="Location">
            <MapView trail={trail} height={250} label="Demo map" />
          </Card>
          <Card title="SOS">
            <div className="sos-wrap" style={{ padding: 0 }}>
              {sosActive ? (<><Badge tone="red">SOS ACTIVE – contacts notified</Badge><Btn onClick={markSafe}>I’m safe – close SOS</Btn></>) : (<HoldButton onComplete={sosNow} />)}
            </div>
          </Card>
          <Card title="Event log">
            {sim.log.length === 0 ? <p className="muted small">Nothing yet.</p> : sim.log.map((l) => <div key={l.id} className={`log-item log-${l.kind}`}><i /><span>{l.text}</span></div>)}
          </Card>
          {sim.status === "done" || sim.status === "sos" ? (
            <Card title="Why this score?"><ExplainBars contributions={sc.explanation} score={Math.max(...sim.history.map((h) => h.score), 0)} /></Card>
          ) : null}
        </div>
      </div>

      {sim.status === "prompt" && sim.prompt && (
        <div className="prompt-back" role="alertdialog" aria-modal="true" aria-label="Safety check-in">
          <div className={cx("prompt", sim.prompt.level === "HIGH" ? "high" : "checkin")}>
            <div><LevelBadge level={sim.prompt.level} /></div>
            <h2>Are you safe?</h2>
            <p className="muted" style={{ margin: 0 }}>Your risk score is {sim.prompt.score.toFixed(2)}. If you do not answer, your emergency contacts will be notified.</p>
            <div className="countdown" aria-live="polite">{sim.prompt.left}</div>
            <div className="progress"><i className={sim.prompt.level === "HIGH" ? "tone-red" : "tone-amber"} style={{ width: `${(sim.prompt.left / sim.prompt.total) * 100}%` }} /></div>
            <div className="row" style={{ justifyContent: "center" }}>
              <Btn size="lg" onClick={cancel}>I’m safe</Btn>
              <Btn size="lg" variant="danger" onClick={sosNow}>Send SOS now</Btn>
            </div>
            <p className="small muted" style={{ margin: 0 }}>Simulation clock is paused during the check-in.</p>
          </div>
        </div>
      )}
    </>
  );
}
