import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import mock from "./data/mock.json";
import { randomId, token, smsText } from "./lib/format";

// One shared store for every role, persisted in localStorage so the demo flows across roles:
// the user triggers an SOS -> the emergency contact sees it -> the admin sees the incident.
const KEY = "sg.demo.state.v2";

const initial = () => ({
  authId: null,
  accounts: mock.accounts,
  contacts: mock.contacts,
  alerts: mock.alerts,
  notifications: mock.notifications,
  sessions: mock.sessions,
  audit: mock.audit,
  privacyRequests: mock.privacyRequests,
  modelRegistry: mock.modelRegistry,
  config: { preset: mock.config.defaultPreset, low: mock.config.presets[mock.config.defaultPreset].low, high: mock.config.presets[mock.config.defaultPreset].high,
    costFN: mock.config.costFN, costFP: mock.config.costFP, checkinSeconds: mock.config.checkinSeconds, highSeconds: mock.config.highSeconds,
    linkExpiryHours: mock.config.linkExpiryHours, retentionDays: mock.config.retentionDays, cooldownTicks: mock.config.cooldownTicks },
  activeSos: null,
  acks: {},
  inbox: {},
  notes: {},
  toast: null,
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial(), ...JSON.parse(raw), toast: null };
  } catch { /* ignore */ }
  return initial();
}

const nowIso = () => new Date().toISOString().slice(0, 19);

function reducer(s, a) {
  switch (a.type) {
    case "set": return { ...s, ...a.patch };
    case "login": return { ...s, authId: a.id };
    case "logout": return { ...s, authId: null };
    case "toast": return { ...s, toast: a.toast };
    case "reset": return { ...initial(), authId: s.authId };
    case "audit": return { ...s, audit: [{ id: randomId("AU"), at: nowIso(), actor: a.actor, action: a.action, target: a.target || "" }, ...s.audit] };
    case "config": return { ...s, config: { ...s.config, ...a.patch } };
    case "contacts": return { ...s, contacts: a.contacts };
    case "accounts": return { ...s, accounts: a.accounts };
    case "alert_add": return { ...s, alerts: [a.alert, ...s.alerts] };
    case "alert_patch": return { ...s, alerts: s.alerts.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)) };
    case "notif_add": return { ...s, notifications: [...a.items, ...s.notifications] };
    case "sos_start": return { ...s, activeSos: a.sos };
    case "sos_trail": return s.activeSos ? { ...s, activeSos: { ...s.activeSos, trail: [...s.activeSos.trail, a.point] } } : s;
    case "sos_end": return { ...s, activeSos: null };
    case "session_add": return { ...s, sessions: [a.session, ...s.sessions] };
    case "ack": return { ...s, acks: { ...s.acks, [a.alertId]: [...(s.acks[a.alertId] || []), a.entry] } };
    case "note": return { ...s, notes: { ...s.notes, [a.alertId]: [...(s.notes[a.alertId] || []), a.entry] } };
    case "privacy": return { ...s, privacyRequests: a.list };
    case "registry": return { ...s, modelRegistry: a.list };
    default: return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    const { toast, ...rest } = state;
    try { localStorage.setItem(KEY, JSON.stringify(rest)); } catch { /* quota */ }
  }, [state]);

  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: "toast", toast: null }), 3200);
    return () => clearTimeout(t);
  }, [state.toast]);

  const actions = useMemo(() => {
    const me = () => ref.current.accounts.find((x) => x.id === ref.current.authId);
    const toast = (text, kind = "info") => dispatch({ type: "toast", toast: { text, kind, id: Math.random() } });
    const audit = (action, target) => dispatch({ type: "audit", actor: me()?.name || "System", action, target });
    return {
      toast, audit,
      login(email, password) {
        const acc = ref.current.accounts.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
        if (!acc) return { ok: false, error: "Wrong e-mail or password (demo accounts use demo123)." };
        if (acc.status === "suspended") return { ok: false, error: "This account is suspended." };
        dispatch({ type: "login", id: acc.id });
        return { ok: true, account: acc };
      },
      loginRole(role) {
        const acc = ref.current.accounts.find((x) => x.role === role && x.password);
        dispatch({ type: "login", id: acc.id });
        return acc;
      },
      logout() { dispatch({ type: "logout" }); },
      resetDemo() { localStorage.removeItem(KEY); dispatch({ type: "reset" }); toast("Demo data reset to the seeded state", "ok"); },

      // contacts
      saveContact(c) {
        const list = ref.current.contacts;
        const exists = list.some((x) => x.id === c.id);
        dispatch({ type: "contacts", contacts: exists ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c] });
        toast(exists ? "Contact updated" : "Contact added", "ok");
      },
      removeContact(id) { dispatch({ type: "contacts", contacts: ref.current.contacts.filter((x) => x.id !== id) }); toast("Contact removed"); },

      // SOS lifecycle
      startSos({ trigger, scenarioId, level, peak }) {
        const s = ref.current; const user = me();
        const owner = s.accounts.find((x) => x.id === (user?.role === "user" ? user.id : "u1"));
        const mine = s.contacts.filter((c) => c.ownerId === owner.id).sort((a, b) => a.priority - b.priority);
        const id = randomId("AL");
        const tk = token();
        const startedAt = nowIso();
        const link = `sg.demo/l/${tk}`;
        const alert = { id, userId: owner.id, type: trigger === "manual" ? "SOS_MANUAL" : "SOS_TIMEOUT", level: level || "HIGH", scenarioId: scenarioId || null, startedAt, endedAt: null,
          peak: peak ?? null, notified: mine.map((c) => c.id), status: "active", resolution: "", windowSeconds: level === "CHECK-IN" ? s.config.checkinSeconds : s.config.highSeconds, live: true };
        dispatch({ type: "alert_add", alert });
        const items = [];
        mine.forEach((c) => (["sms", "push", "email"]).forEach((ch) => {
          if (!c.channels[ch]) return;
          items.push({ id: randomId("N"), alertId: id, contactId: c.id, to: ch === "email" ? c.email : c.phone, channel: ch,
            provider: { sms: "Twilio", push: "Firebase Cloud Messaging", email: "SMTP" }[ch], status: "delivered", at: startedAt, error: null,
            body: ch === "sms" ? smsText(owner.name, link, s.config.linkExpiryHours) : `${owner.name} needs help – open live location` });
        }));
        dispatch({ type: "notif_add", items });
        dispatch({ type: "sos_start", sos: { id, userId: owner.id, startedAt, trigger, scenarioId: scenarioId || null, token: tk, link,
          expiresAt: new Date(Date.now() + s.config.linkExpiryHours * 3600e3).toISOString(), trail: [] } });
        audit(`SOS started (${trigger}) for ${owner.name}`, id);
        return alert;
      },
      appendTrail(point) { dispatch({ type: "sos_trail", point }); },
      endSos(resolution, by) {
        const sos = ref.current.activeSos; if (!sos) return;
        dispatch({ type: "alert_patch", id: sos.id, patch: { status: "closed", endedAt: nowIso(), resolution, live: false, trail: sos.trail } });
        dispatch({ type: "sos_end" });
        audit(`SOS ${sos.id} closed: ${resolution}`, sos.id);
        toast("SOS closed – " + resolution, "ok");
      },
      cancelledCheckin({ scenarioId, level, peak, seconds, windowSeconds }) {
        const owner = ref.current.accounts.find((x) => x.id === (me()?.role === "user" ? me().id : "u1"));
        const t = nowIso();
        dispatch({ type: "alert_add", alert: { id: randomId("AL"), userId: owner.id, type: "CHECKIN_CANCELLED", level, scenarioId, startedAt: t, endedAt: t, peak, notified: [], status: "closed",
          resolution: `User cancelled the check-in after ${seconds} s`, windowSeconds } });
      },
      addSession(session) { dispatch({ type: "session_add", session }); },
      ack(alertId, action) {
        dispatch({ type: "ack", alertId, entry: { by: me()?.name || "Contact", at: nowIso(), action } });
        toast(action, "ok");
      },
      addNote(alertId, text) { dispatch({ type: "note", alertId, entry: { by: me()?.name || "Admin", at: nowIso(), text } }); },

      // admin
      setConfig(patch) { dispatch({ type: "config", patch }); },
      applyPreset(name) {
        const p = mock.config.presets[name];
        dispatch({ type: "config", patch: { preset: name, low: p.low, high: p.high } });
        audit(`Thresholds set to ${p.label}: ${p.low} / ${p.high}`, "config");
        toast(`Thresholds: ${p.low} / ${p.high}`, "ok");
      },
      setAccountStatus(id, status) {
        dispatch({ type: "accounts", accounts: ref.current.accounts.map((x) => (x.id === id ? { ...x, status } : x)) });
        audit(`${status === "suspended" ? "Suspended" : "Reactivated"} account`, id);
      },
      addAccount(acc) {
        dispatch({ type: "accounts", accounts: [...ref.current.accounts, acc] });
        audit(`Created account ${acc.name}`, acc.id);
        toast("Account created", "ok");
      },
      updateConsent(id, patch) {
        dispatch({ type: "accounts", accounts: ref.current.accounts.map((x) => (x.id === id ? { ...x, consent: { ...x.consent, ...patch } } : x)) });
      },
      resolvePrivacy(id, status) {
        dispatch({ type: "privacy", list: ref.current.privacyRequests.map((x) => (x.id === id ? { ...x, status } : x)) });
        audit(`Privacy request ${id} ${status}`, id);
        toast(`Request ${status}`, "ok");
      },
      addPrivacyRequest(userId, type) {
        dispatch({ type: "privacy", list: [{ id: randomId("PR"), userId, type, status: "pending", at: nowIso() }, ...ref.current.privacyRequests] });
        toast("Request sent to the admin", "ok");
      },
      setModelStatus(id, status) {
        let list = ref.current.modelRegistry.map((m) => {
          if (m.id === id) return { ...m, status };
          if (status === "active" && m.status === "active") return { ...m, status: "staged" };
          return m;
        });
        dispatch({ type: "registry", list });
        audit(`Model ${id} set to ${status}`, id);
        toast(`Model ${id} is now ${status}`, "ok");
      },
    };
  }, []);

  const value = useMemo(() => ({ state, actions, dispatch }), [state, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
export const useAuth = () => {
  const { state } = useStore();
  return state.accounts.find((a) => a.id === state.authId) || null;
};
