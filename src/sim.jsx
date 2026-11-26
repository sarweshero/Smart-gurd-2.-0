import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import mock from "./data/mock.json";
import { useStore } from "./store";
import { levelFor, scenarioById, randomId } from "./lib/format";

/* Live-monitor simulation. Replays a scenario tick by tick (1 tick = 10 s of the paper's session window,
   shown here at 1 s per tick by default) and runs the paper's two-stage alert state machine:
   LOW -> keep monitoring | CHECK-IN -> 15 s prompt | HIGH -> 5 s prompt.
   Cancel -> back to monitoring. Timeout -> SOS to contacts. A manual SOS works in every state. */

const SimCtx = createContext(null);
const TOTAL = mock.config.windowTicks;

const fresh = () => ({ status: "idle", scenarioId: null, tick: 0, history: [], prompt: null, speed: 1, auto: "manual", cooldown: 0, sosId: null, recorded: false, log: [] });

export function SimProvider({ children }) {
  const { state, actions } = useStore();
  const eng = useRef(fresh());
  const [ui, setUi] = useState(fresh());
  const st = useRef(state); st.current = state;
  const act = useRef(actions); act.current = actions;
  const publish = useCallback(() => setUi({ ...eng.current, history: [...eng.current.history], log: [...eng.current.log] }), []);
  const timers = useRef({ prompt: null, auto: null });

  const thresholds = () => ({ low: st.current.config.low, high: st.current.config.high });
  const log = (text, kind = "info") => { eng.current.log.unshift({ id: randomId("L"), text, kind, tick: eng.current.tick }); eng.current.log = eng.current.log.slice(0, 40); };

  const clearTimers = () => { clearInterval(timers.current.prompt); clearTimeout(timers.current.auto); };

  const finish = useCallback(() => {
    const e = eng.current; if (e.recorded) return;
    e.recorded = true;
    const sc = scenarioById(e.scenarioId);
    const peak = Math.max(...e.history.map((h) => h.score), 0);
    const outcome = e.sosId ? "SOS sent" : e.log.some((l) => l.kind === "cancel") ? "Check-in cancelled" : "No alert";
    const me = st.current.accounts.find((a) => a.id === st.current.authId);
    act.current.addSession({ id: randomId("s"), userId: me?.role === "user" ? me.id : "u1", scenarioId: e.scenarioId, startedAt: new Date().toISOString().slice(0, 19), outcome, peak });
    e.status = e.sosId ? "sos" : "done";
    log(`Session finished – ${sc.name}: ${outcome}`, "end");
    publish();
  }, [publish]);

  const escalate = useCallback((trigger) => {
    const e = eng.current; clearTimers();
    const p = e.prompt;
    const alert = act.current.startSos({ trigger, scenarioId: e.scenarioId, level: p?.level || "HIGH", peak: p?.score ?? (e.history.at(-1)?.score ?? null) });
    e.sosId = alert.id; e.prompt = null; e.status = "sos";
    log(trigger === "manual" ? "Manual SOS pressed – contacts notified" : "Check-in window expired – SOS sent to contacts", "sos");
    // seed the trail with the position so far
    const sc = e.scenarioId && scenarioById(e.scenarioId);
    if (sc) e.history.forEach((h, i) => act.current.appendTrail({ ...sc.path[i], t: i * 10, score: h.score }));
    else act.current.appendTrail({ x: mock.home.x, y: mock.home.y, t: 0, score: 0 });
    publish();
  }, [publish]);

  const openPrompt = (level, score) => {
    const e = eng.current; const cfg = st.current.config;
    const total = level === "HIGH" ? cfg.highSeconds : cfg.checkinSeconds;
    e.prompt = { level, total, left: total, score, elapsed: 0 };
    e.status = "prompt";
    log(`Score ${score.toFixed(2)} → ${level}. ${total}-second check-in started`, level === "HIGH" ? "high" : "checkin");
    clearInterval(timers.current.prompt);
    timers.current.prompt = setInterval(() => {
      const p = eng.current.prompt; if (!p) return;
      p.left -= 1; p.elapsed += 1;
      if (p.left <= 0) { clearInterval(timers.current.prompt); escalate("timeout"); } else publish();
    }, 1000);
    if (e.auto === "cancel") timers.current.auto = setTimeout(() => cancel(), 2200);
    publish();
  };

  const cancel = useCallback(() => {
    const e = eng.current; const p = e.prompt; if (!p) return;
    clearTimers();
    act.current.cancelledCheckin({ scenarioId: e.scenarioId, level: p.level, peak: p.score, seconds: p.elapsed, windowSeconds: p.total });
    e.prompt = null; e.status = "running"; e.cooldown = st.current.config.cooldownTicks;
    log(`User cancelled the check-in after ${p.elapsed} s – monitoring resumes`, "cancel");
    publish();
  }, [publish]);

  const step = useCallback(() => {
    const e = eng.current; if (e.status !== "running" && e.status !== "sos") return;
    if (!e.scenarioId) return;
    const sc = scenarioById(e.scenarioId); const i = e.tick;
    if (i >= TOTAL) return finish();
    const t = sc.ticks[i]; const level = levelFor(t.score, thresholds());
    e.history.push({ tick: i, score: t.score, level });
    e.tick = i + 1;
    if (e.sosId) act.current.appendTrail({ ...sc.path[i], t: i * 10, score: t.score });
    if (e.status === "running") {
      if (e.cooldown > 0) e.cooldown -= 1;
      else if (level !== "LOW") { openPrompt(level, t.score); return; }
    }
    if (e.tick >= TOTAL) finish(); else publish();
  }, [finish, publish]);

  // main clock
  useEffect(() => {
    if (ui.status !== "running" && ui.status !== "sos") return;
    const id = setInterval(step, 1000 / ui.speed);
    return () => clearInterval(id);
  }, [ui.status, ui.speed, step]);

  useEffect(() => () => clearTimers(), []);

  const api = useMemo(() => ({
    start(scenarioId, auto = "manual", speed = 1) {
      clearTimers();
      eng.current = { ...fresh(), status: "running", scenarioId, speed, auto };
      log(`Monitoring started – ${scenarioById(scenarioId).name}`, "start");
      publish();
    },
    stop() { clearTimers(); eng.current = fresh(); publish(); },
    setSpeed(speed) { eng.current.speed = speed; publish(); },
    setAuto(auto) { eng.current.auto = auto; publish(); },
    cancel,
    sosNow() {
      const e = eng.current;
      if (e.sosId) return;
      if (e.status === "idle" || e.status === "done") { e.status = "running"; e.scenarioId = e.scenarioId || null; }
      escalate("manual");
    },
    markSafe() {
      const e = eng.current;
      act.current.endSos("User marked safe");
      log("User marked safe – SOS closed", "end");
      e.sosId = null; e.cooldown = st.current.config.cooldownTicks; e.status = e.scenarioId && e.tick < TOTAL ? "running" : "done";
      publish();
    },
  }), [cancel, escalate, publish]);

  const value = useMemo(() => ({ sim: ui, ...api, thresholds: { low: state.config.low, high: state.config.high } }), [ui, api, state.config.low, state.config.high]);
  return <SimCtx.Provider value={value}>{children}</SimCtx.Provider>;
}

export const useSim = () => useContext(SimCtx);
