// Generates src/data/mock.json – the single seeded data source used by every page.
// Numbers marked "paper" come from the Smart Guardian 2.0 Phase 2 paper. Everything else is invented demo data.
// Run: node scripts/generate-mock.mjs
import { writeFileSync } from "node:fs";

// ---------- tiny seeded PRNG so the file is reproducible ----------
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(100);
const r2 = (n) => Math.round(n * 100) / 100;
const r3 = (n) => Math.round(n * 1000) / 1000;
const jit = (amp) => (rnd() - 0.5) * 2 * amp;

// ---------- map paths (0..100 grid) ----------
const lerp = (a, b, t) => a + (b - a) * t;
function pathFrom(wps, n = 12) {
  const segs = wps.length - 1; const out = [];
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * segs; const k = Math.min(Math.floor(u), segs - 1); const t = u - k;
    out.push({ x: r2(lerp(wps[k][0], wps[k + 1][0], t)), y: r2(lerp(wps[k][1], wps[k + 1][1], t)) });
  }
  return out;
}
const usualRoute = [[14, 74], [32, 62], [50, 56], [66, 44], [84, 30]].map(([x, y]) => ({ x, y }));

// ---------- scenarios: 12 ticks of 10 s each ----------
const T = 12;
const seq = (f) => Array.from({ length: T }, (_, i) => f(i));
const mk = (id, name, type, blurb, lookalike, speed, accel, dev, score, wps, explanation, expected) => ({
  id, name, type, blurb, lookalike, expected,
  ticks: Array.from({ length: T }, (_, i) => ({ t: i * 10, speed: r2(speed[i]), accel: r2(accel[i]), dev: r2(dev[i]), score: r3(score[i]) })),
  path: pathFrom(wps),
  explanation,
});
const scenarios = [
  mk("night_walk", "Night walk with growing route deviation", "threat",
    "A woman walking home at night is gradually steered away from her usual route. Deviation grows slowly, so this is the weakest threat scenario.", null,
    seq(() => 4.4 + jit(0.4)), seq((i) => 0.05 + i * 0.01 + Math.abs(jit(0.03))), seq((i) => 0.05 + Math.pow(i / 11, 1.6) * 1.55),
    [0.09, 0.11, 0.14, 0.2, 0.27, 0.36, 0.47, 0.58, 0.69, 0.77, 0.82, 0.85],
    [[14, 74], [32, 62], [46, 58], [52, 70], [60, 82], [74, 90]],
    [{ group: "Late-night timing", weight: 0.45 }, { group: "High-risk location", weight: 0.45 }, { group: "Route deviation", weight: 0.28 }], "HIGH"),
  mk("followed", "Being followed", "threat",
    "Walking pace with repeated stop–restart as someone follows. Route deviation stays moderate.", null,
    [4.8, 4.9, 2.1, 0, 4.8, 5.0, 1.8, 0, 5.1, 5.2, 2.0, 0], seq(() => 0.12 + Math.abs(jit(0.06))), seq((i) => 0.1 + i * 0.035),
    [0.1, 0.13, 0.19, 0.26, 0.33, 0.4, 0.5, 0.58, 0.66, 0.72, 0.76, 0.78],
    [[14, 74], [32, 62], [50, 56], [58, 50], [66, 44]],
    [{ group: "Erratic movement", weight: 0.38 }, { group: "Late-night timing", weight: 0.3 }, { group: "High-risk location", weight: 0.2 }], "HIGH"),
  mk("forced_entry", "Forced vehicle entry", "threat",
    "Walking, then a sudden jump to vehicle speed with an acceleration spike and rapid route deviation.", null,
    [4.5, 4.6, 4.4, 4.5, 4.3, 3.0, 28, 41, 44, 46, 45, 47], [0.1, 0.1, 0.11, 0.1, 0.12, 0.9, 0.6, 0.2, 0.15, 0.12, 0.12, 0.1],
    [0.05, 0.06, 0.07, 0.07, 0.08, 0.1, 0.6, 1.8, 3.4, 5.2, 7.1, 9.0],
    [0.08, 0.09, 0.1, 0.11, 0.12, 0.35, 0.82, 0.93, 0.96, 0.97, 0.97, 0.98],
    [[14, 74], [24, 66], [28, 64], [40, 52], [70, 30], [96, 10]],
    [{ group: "Sudden speed change", weight: 0.5 }, { group: "Route deviation", weight: 0.45 }, { group: "Acceleration spike", weight: 0.35 }], "HIGH"),
  mk("struggle", "Struggle or fall", "threat",
    "Normal walking, then a burst of high acceleration variance followed by no movement.", null,
    [4.6, 4.5, 4.6, 4.4, 2.5, 0.3, 0, 0, 0, 0, 0, 0], [0.1, 0.1, 0.12, 0.15, 0.9, 1.0, 0.7, 0.4, 0.15, 0.1, 0.1, 0.1], seq(() => 0.06 + Math.abs(jit(0.02))),
    [0.09, 0.1, 0.11, 0.14, 0.7, 0.88, 0.91, 0.93, 0.93, 0.94, 0.94, 0.94],
    [[40, 60], [44, 58], [46, 57], [46, 57]],
    [{ group: "Acceleration spike", weight: 0.55 }, { group: "Abrupt stop", weight: 0.4 }, { group: "Late-night timing", weight: 0.15 }], "HIGH"),
  mk("cab_ride", "Night cab ride ending in a sudden stop", "benign",
    "Cab at 30–40 km/h; an abrupt stop at the drop-off looks like a threat on a single snapshot.", "Abrupt stop",
    [28, 32, 35, 38, 36, 34, 37, 35, 33, 30, 18, 0], [0.05, 0.05, 0.06, 0.05, 0.05, 0.06, 0.05, 0.05, 0.06, 0.08, 0.45, 0.4], seq(() => 0.03 + Math.abs(jit(0.01))),
    [0.06, 0.06, 0.07, 0.07, 0.07, 0.08, 0.08, 0.09, 0.1, 0.12, 0.2, 0.17],
    [[8, 80], [30, 66], [54, 52], [78, 36], [86, 30]],
    [{ group: "Abrupt stop", weight: 0.1 }, { group: "Late-night timing", weight: 0.08 }], "LOW"),
  mk("jogging", "Jogging", "benign", "High, steady motion variance – similar to a struggle on one reading, but sustained and regular.", "High motion variance",
    seq(() => 10 + jit(1)), seq(() => 0.6 + jit(0.1)), seq(() => 0.05 + Math.abs(jit(0.02))),
    [0.12, 0.14, 0.16, 0.18, 0.2, 0.19, 0.17, 0.18, 0.2, 0.22, 0.19, 0.16],
    [[14, 74], [24, 66], [30, 74], [22, 84], [14, 74]], [{ group: "Erratic movement", weight: 0.12 }], "LOW"),
  mk("dropped_phone", "Dropped phone", "benign", "One acceleration spike, then normal walking.", "Single acceleration spike",
    seq(() => 4.5 + jit(0.3)), seq((i) => (i === 6 ? 0.95 : 0.1)), seq(() => 0.04 + Math.abs(jit(0.01))),
    [0.08, 0.08, 0.09, 0.09, 0.09, 0.1, 0.24, 0.16, 0.12, 0.1, 0.09, 0.09],
    [[14, 74], [32, 62], [50, 56], [58, 50]], [{ group: "Acceleration spike", weight: 0.14 }], "LOW"),
  mk("detour", "Route detour", "benign", "A diversion pushes the route deviation up for a short time. The hardest benign case; the check-in is meant to absorb it.", "Route deviation",
    seq(() => 22 + jit(2)), seq(() => 0.1 + Math.abs(jit(0.03))), [0.02, 0.05, 0.15, 0.35, 0.6, 0.85, 1.1, 1.05, 0.8, 0.5, 0.2, 0.06],
    [0.07, 0.08, 0.1, 0.14, 0.2, 0.26, 0.31, 0.32, 0.31, 0.24, 0.16, 0.11],
    [[10, 78], [30, 64], [44, 58], [52, 72], [64, 66], [78, 52], [86, 32]],
    [{ group: "Erratic movement", weight: 0.18 }, { group: "Route deviation", weight: 0.15 }], "CHECK-IN"),
  mk("bus_cycle", "Bus or cycle ride", "benign", "Steady 18–24 km/h travel on a regular commute.", null,
    seq(() => 21 + jit(3)), seq(() => 0.15 + Math.abs(jit(0.04))), seq(() => 0.1 + Math.abs(jit(0.03))),
    seq(() => 0.08 + Math.abs(jit(0.01))), [[6, 86], [40, 60], [70, 40], [92, 24]], [{ group: "Route deviation", weight: 0.05 }], "LOW"),
  mk("friend_visit", "Visit to a friend’s home", "benign", "Walks to a known place and stays still.", null,
    [4.5, 4.5, 4.4, 4.6, 3, 1, 0, 0, 0, 0, 0, 0], seq(() => 0.05), seq(() => 0.05),
    [0.05, 0.05, 0.06, 0.06, 0.06, 0.06, 0.06, 0.05, 0.05, 0.05, 0.05, 0.05],
    [[14, 74], [26, 66], [34, 60], [34, 60]], [{ group: "Late-night timing", weight: 0.05 }], "LOW"),
];

// ---------- 20 features (paper Table III) ----------
const feat = (id, name, group, kind, desc, imp) => ({ id, name, group, kind, desc, importance: imp });
const features = [
  feat("hour", "hour_of_day", "Device and time", "snapshot", "Local hour, 0–23", 0.004),
  feat("is_night", "is_night", "Device and time", "snapshot", "Hour in 21:00–05:00", 0.006),
  feat("battery", "battery_level", "Device and time", "snapshot", "Device battery percentage", 0.001),
  feat("low_battery", "low_battery", "Device and time", "snapshot", "Battery below 20%", 0.001),
  feat("speed", "speed_kmh (last tick)", "Motion", "snapshot", "Speed at the latest tick", 0.006),
  feat("accel", "accel_variance (last tick)", "Motion", "snapshot", "Accelerometer variance at the latest tick", 0.005),
  feat("sudden_stop", "sudden_stop", "Motion", "snapshot", "Sharp deceleration after sustained motion", 0.003),
  feat("dist_home", "distance_from_home_km", "Location", "snapshot", "Distance from registered home", 0.003),
  feat("dev_last", "route_deviation (last tick)", "Location", "snapshot", "Deviation from usual route at the latest tick", 0.008),
  feat("loc_risk", "location_risk_score", "Location", "snapshot", "Historical incident density, 0–1", 0.005),
  feat("spd_mean", "speed_mean", "Motion", "window", "Mean speed over the 2-minute window", 0.071),
  feat("spd_std", "speed_std", "Motion", "window", "Speed spread over the window", 0.094),
  feat("spd_max", "speed_max", "Motion", "window", "Maximum speed in the window", 0.008),
  feat("spd_jump", "largest_speed_jump", "Motion", "window", "Largest tick-to-tick speed change", 0.007),
  feat("stop_restart", "stop_restart_count", "Motion", "window", "Number of stop–restart events", 0.006),
  feat("stopped_frac", "fraction_ticks_stopped", "Motion", "window", "Share of ticks with speed near zero", 0.005),
  feat("acc_max", "accel_max", "Motion", "window", "Maximum accelerometer variance", 0.008),
  feat("acc_mean", "accel_mean", "Motion", "window", "Mean accelerometer variance", 0.004),
  feat("dev_max", "route_deviation_max", "Location", "window", "Largest route deviation in the window", 0.008),
  feat("dev_slope", "route_deviation_slope", "Location", "window", "Is the user drifting further from the usual route?", 0.062),
];

// ---------- models (paper Table IV) ----------
const models = [
  { id: "lr", name: "Logistic Regression", config: "L2, balanced class weights", auc: 0.951, sd: 0.008, ap: 0.916, precision: 0.83, recall: 0.906, f1: 0.866, snapshotAuc: 0.887, phase1Auc: 0.7445 },
  { id: "hgb", name: "Hist. Gradient Boosting", config: "200 iterations, depth 4", auc: 0.962, sd: 0.004, ap: 0.94, precision: 0.917, recall: 0.898, f1: 0.908, snapshotAuc: 0.938, phase1Auc: 0.7151, selected: true },
  { id: "rf", name: "Random Forest", config: "300 trees", auc: 0.964, sd: 0.005, ap: 0.944, precision: 0.923, recall: 0.904, f1: 0.914, snapshotAuc: null },
  { id: "gb", name: "Gradient Boosting", config: "200 trees, depth 3", auc: 0.962, sd: 0.004, ap: 0.941, precision: 0.911, recall: 0.895, f1: 0.903, snapshotAuc: null },
  { id: "mlp", name: "MLP (64-32)", config: "two hidden layers, 64 and 32 units", auc: 0.962, sd: 0.005, ap: 0.936, precision: 0.914, recall: 0.903, f1: 0.908, snapshotAuc: null },
];

// ---------- reliability curves (illustrative bins that match the ECE values in paper Table V) ----------
const bins = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95];
const curve = (off) => bins.map((b, i) => ({ conf: b, acc: r3(Math.min(1, Math.max(0, b + off[i]))) }));
const reliability = {
  note: "Illustrative curves drawn to match the ECE values in Table V (the paper’s Fig. 5 uses the real test data).",
  lrRaw: curve([0.02, 0.0, -0.04, -0.08, -0.1, -0.1, -0.09, -0.06, -0.03, -0.01]),
  lrIsotonic: curve([0.01, 0.0, -0.01, 0.01, 0.0, -0.02, 0.01, 0.0, 0.01, 0.0]),
  hgbRaw: curve([0.0, 0.01, -0.01, 0.0, 0.01, -0.01, 0.0, 0.01, -0.01, 0.0]),
};
const calibration = [
  { model: "Logistic Regression", method: "raw", ece: 0.068, brier: 0.078, logloss: 0.298 },
  { model: "Logistic Regression", method: "Platt", ece: 0.025, brier: 0.066, logloss: 0.239 },
  { model: "Logistic Regression", method: "isotonic", ece: 0.02, brier: 0.067, logloss: 0.278 },
  { model: "Hist. Gradient Boosting", method: "raw", ece: 0.016, brier: 0.051, logloss: 0.207 },
  { model: "Hist. Gradient Boosting", method: "isotonic", ece: 0.019, brier: 0.052, logloss: 0.228 },
  { model: "Random Forest", method: "raw", ece: 0.025, brier: 0.049, logloss: 0.194 },
  { model: "Random Forest", method: "Platt", ece: 0.017, brier: 0.047, logloss: 0.186 },
];
// operating points (paper Table VI, C_FN:C_FP = 5:1)
const operatingPoints = [
  { threshold: 0.29, label: "tuned lower", recall: 94.7, fpRate: 11.1, cost: 167.5 },
  { threshold: 0.34, label: "tuned upper", recall: 92.3, fpRate: 5.3, cost: 174.4 },
  { threshold: 0.35, label: "Phase 1 lower", recall: 92.3, fpRate: 5.3, cost: 174.4 },
  { threshold: 0.5, label: "", recall: 92.2, fpRate: 5.3, cost: 177.5 },
  { threshold: 0.7, label: "Phase 1 upper", recall: 85.5, fpRate: 2.6, cost: 281.9 },
];

// ---------- policies (paper Table VII) ----------
const policies = [
  { id: "direct", name: "Direct alert", falseAlarm: 9.6, missed: 1.4, delay: 0 },
  { id: "ts5", name: "Two-stage, 5 s", falseAlarm: 2.9, missed: 11.2, delay: 5 },
  { id: "ts15", name: "Two-stage, 15 s", falseAlarm: 1.4, missed: 11.2, delay: 15 },
  { id: "ts30", name: "Two-stage, 30 s", falseAlarm: 0.8, missed: 11.2, delay: 30 },
  { id: "adaptive", name: "Adaptive 5 s / 15 s", falseAlarm: 2.0, missed: 11.2, delay: 5 },
];
const cancelSensitivity = [
  { cancelProb: 0.1, missed: 11.2 },
  { cancelProb: 0.3, missed: 30.9 },
  { cancelProb: 0.5, missed: 50.7 },
];
const userResponseAssumptions = {
  benignIgnore: [{ window: 5, p: 0.3 }, { window: 15, p: 0.15 }, { window: 30, p: 0.08 }],
  threatenedCancel: 0.1,
  note: "Assumed user behaviour from the paper (Section IV-G); a field study is needed to measure it.",
};

// behaviour by scenario (paper Fig. 6; the paper gives some exact values, others are "almost always")
const scenarioBehaviour = [
  { id: "night_walk", low: 5.2, checkin: 14.3, high: 80.5 },
  { id: "followed", low: 1.3, checkin: 5.0, high: 93.7, note: "paper: flagged in 98.7% of cases" },
  { id: "forced_entry", low: 0.2, checkin: 0.8, high: 99.0 },
  { id: "struggle", low: 0.3, checkin: 0.7, high: 99.0 },
  { id: "cab_ride", low: 97.5, checkin: 1.5, high: 1.0 },
  { id: "jogging", low: 97.0, checkin: 2.0, high: 1.0 },
  { id: "dropped_phone", low: 92.0, checkin: 5.7, high: 2.3, note: "paper: HIGH in 2.3% of sessions" },
  { id: "detour", low: 53.4, checkin: 29.3, high: 17.3, note: "paper: 53.4 / 29.3 / 17.3" },
  { id: "bus_cycle", low: 98.5, checkin: 1.0, high: 0.5 },
  { id: "friend_visit", low: 99.0, checkin: 0.7, high: 0.3 },
];

// ---------- analysis ----------
const ablation = [
  { label: "All 20 features", auc: 0.961 },
  { label: "Without motion", auc: 0.914 },
  { label: "Without location", auc: 0.956 },
  { label: "Without device & time", auc: 0.956 },
  { label: "Motion only", auc: 0.945 },
  { label: "Location only", auc: 0.895 },
  { label: "Device & time only", auc: 0.623 },
];
const robustness = [
  { label: "Clean test set", auc: 0.962 },
  { label: "GPS drift up to 0.5 km", auc: 0.957, note: "paper: changed by less than 0.01" },
  { label: "Gaussian noise (7 features)", auc: 0.881 },
  { label: "50% readings missing", auc: 0.869 },
];
const latency = { extractionMedianMs: 0.21, totalMedianMs: 3.9, p95Ms: 4.7, p99Ms: 6.3, tickIntervalS: 10, note: "Single process, two-core machine, no network. Network, queueing and delivery were not measured." };
const explanations = [
  { id: "ex_night", title: "Night-walk deviation", score: 0.78, scenarioId: "night_walk", contributions: [{ group: "Late-night timing", weight: 0.45 }, { group: "High-risk location", weight: 0.45 }, { group: "Route deviation", weight: 0.28 }] },
  { id: "ex_detour", title: "Route detour", score: 0.29, scenarioId: "detour", contributions: [{ group: "Erratic movement", weight: 0.18 }, { group: "Route deviation", weight: 0.15 }] },
];
const lrCoefficients = [
  { feature: "route_deviation (last)", coef: 1.57 }, { feature: "accel_variance", coef: -1.19, caveat: "sign is an artefact of correlated features" },
  { feature: "location_risk_score", coef: 0.76 }, { feature: "speed (last)", coef: -0.59 }, { feature: "sudden_stop", coef: -0.56 }, { feature: "is_night", coef: 0.47 },
];

// ---------- people ----------
const accounts = [
  { id: "u1", role: "user", name: "Ananya R.", email: "ananya@demo.sg", password: "demo123", phone: "+91 98400 11001", status: "active", joined: "2026-09-14", lastActive: "2026-11-26T08:40:00", city: "Coimbatore", consent: { location: true, motion: true, retentionDays: 30 }, color: "#0f766e" },
  { id: "c1", role: "contact", name: "Meera R.", email: "meera@demo.sg", password: "demo123", phone: "+91 98400 22002", status: "active", joined: "2026-09-14", lastActive: "2026-11-26T09:02:00", city: "Coimbatore", color: "#b45309" },
  { id: "a1", role: "admin", name: "Operations Admin", email: "admin@demo.sg", password: "demo123", phone: "+91 98400 33003", status: "active", joined: "2026-08-30", lastActive: "2026-11-26T10:10:00", color: "#4338ca" },
  { id: "m1", role: "ml", name: "Model Engineer", email: "ml@demo.sg", password: "demo123", phone: "+91 98400 44004", status: "active", joined: "2026-08-30", lastActive: "2026-11-25T18:30:00", color: "#9333ea" },
  { id: "u2", role: "user", name: "Divya S.", email: "divya@demo.sg", phone: "+91 98400 11002", status: "active", joined: "2026-09-20", lastActive: "2026-11-26T07:15:00", city: "Chennai", consent: { location: true, motion: true, retentionDays: 14 }, color: "#be185d" },
  { id: "u3", role: "user", name: "Lakshmi P.", email: "lakshmi@demo.sg", phone: "+91 98400 11003", status: "active", joined: "2026-10-02", lastActive: "2026-11-25T21:00:00", city: "Madurai", consent: { location: true, motion: true, retentionDays: 30 }, color: "#0369a1" },
  { id: "u4", role: "user", name: "Farah K.", email: "farah@demo.sg", phone: "+91 98400 11004", status: "active", joined: "2026-10-09", lastActive: "2026-11-24T19:20:00", city: "Bengaluru", consent: { location: true, motion: false, retentionDays: 7 }, color: "#15803d" },
  { id: "u5", role: "user", name: "Gayathri M.", email: "gayathri@demo.sg", phone: "+91 98400 11005", status: "active", joined: "2026-10-12", lastActive: "2026-11-26T06:55:00", city: "Coimbatore", consent: { location: true, motion: true, retentionDays: 30 }, color: "#c2410c" },
  { id: "u6", role: "user", name: "Nisha T.", email: "nisha@demo.sg", phone: "+91 98400 11006", status: "active", joined: "2026-10-18", lastActive: "2026-11-23T22:05:00", city: "Salem", consent: { location: true, motion: true, retentionDays: 30 }, color: "#7c3aed" },
  { id: "u7", role: "user", name: "Sneha V.", email: "sneha@demo.sg", phone: "+91 98400 11007", status: "active", joined: "2026-10-30", lastActive: "2026-11-25T08:10:00", city: "Coimbatore", consent: { location: true, motion: true, retentionDays: 14 }, color: "#0e7490" },
  { id: "u8", role: "user", name: "Pooja L.", email: "pooja@demo.sg", phone: "+91 98400 11008", status: "suspended", joined: "2026-11-02", lastActive: "2026-11-12T10:00:00", city: "Erode", consent: { location: false, motion: false, retentionDays: 7 }, color: "#64748b" },
  { id: "c2", role: "contact", name: "Karthik R.", email: "karthik@demo.sg", phone: "+91 98400 22003", status: "active", joined: "2026-09-15", lastActive: "2026-11-25T20:40:00", city: "Chennai", color: "#b45309" },
  { id: "c3", role: "contact", name: "Janani S.", email: "janani@demo.sg", phone: "+91 98400 22004", status: "active", joined: "2026-09-16", lastActive: "2026-11-26T05:30:00", city: "Coimbatore", color: "#b45309" },
];
const contacts = [
  { id: "k1", ownerId: "u1", accountId: "c1", name: "Meera R.", relation: "Mother", phone: "+91 98400 22002", email: "meera@demo.sg", priority: 1, channels: { sms: true, push: true, email: false }, verified: true },
  { id: "k2", ownerId: "u1", accountId: "c2", name: "Karthik R.", relation: "Brother", phone: "+91 98400 22003", email: "karthik@demo.sg", priority: 2, channels: { sms: true, push: true, email: true }, verified: true },
  { id: "k3", ownerId: "u1", accountId: "c3", name: "Janani S.", relation: "Friend", phone: "+91 98400 22004", email: "janani@demo.sg", priority: 3, channels: { sms: false, push: true, email: true }, verified: true },
  { id: "k4", ownerId: "u2", name: "Suresh S.", relation: "Father", phone: "+91 98400 55001", email: "suresh@demo.sg", priority: 1, channels: { sms: true, push: false, email: false }, verified: true },
  { id: "k5", ownerId: "u3", name: "Anitha P.", relation: "Sister", phone: "+91 98400 55002", email: "anitha@demo.sg", priority: 1, channels: { sms: true, push: true, email: false }, verified: true },
  { id: "k6", ownerId: "u5", name: "Murali M.", relation: "Husband", phone: "+91 98400 55003", email: "murali@demo.sg", priority: 1, channels: { sms: true, push: true, email: true }, verified: true },
];

// ---------- history: sessions for the demo user ----------
const sessions = [
  { id: "s101", userId: "u1", scenarioId: "bus_cycle", startedAt: "2026-11-25T08:05:00", outcome: "No alert" },
  { id: "s102", userId: "u1", scenarioId: "cab_ride", startedAt: "2026-11-24T21:40:00", outcome: "No alert" },
  { id: "s103", userId: "u1", scenarioId: "detour", startedAt: "2026-11-24T18:12:00", outcome: "Check-in cancelled" },
  { id: "s104", userId: "u1", scenarioId: "jogging", startedAt: "2026-11-23T06:20:00", outcome: "No alert" },
  { id: "s105", userId: "u1", scenarioId: "friend_visit", startedAt: "2026-11-22T19:00:00", outcome: "No alert" },
  { id: "s106", userId: "u1", scenarioId: "dropped_phone", startedAt: "2026-11-20T09:15:00", outcome: "No alert" },
  { id: "s107", userId: "u1", scenarioId: "night_walk", startedAt: "2026-11-18T22:30:00", outcome: "SOS sent (timeout)" },
  { id: "s108", userId: "u1", scenarioId: "detour", startedAt: "2026-11-15T17:45:00", outcome: "Check-in cancelled" },
].map((s) => {
  const sc = scenarios.find((x) => x.id === s.scenarioId);
  return { ...s, peak: Math.max(...sc.ticks.map((t) => t.score)) };
});

// ---------- alerts / incidents ----------
// type: SOS_TIMEOUT (check-in ignored), SOS_MANUAL, CHECKIN_CANCELLED (false alarm absorbed)
const alerts = [
  { id: "AL-1042", userId: "u1", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-24T18:12:40", endedAt: "2026-11-24T18:12:52", peak: 0.32, notified: [], status: "closed", resolution: "User cancelled the check-in after 12 s", windowSeconds: 15 },
  { id: "AL-1041", userId: "u5", type: "SOS_TIMEOUT", level: "HIGH", scenarioId: "followed", startedAt: "2026-11-24T21:05:10", endedAt: "2026-11-24T21:31:00", peak: 0.76, notified: ["k6"], status: "closed", resolution: "Contact reached the user; safe", windowSeconds: 5 },
  { id: "AL-1040", userId: "u3", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-24T08:20:00", endedAt: "2026-11-24T08:20:09", peak: 0.31, notified: [], status: "closed", resolution: "User cancelled the check-in after 9 s", windowSeconds: 15 },
  { id: "AL-1039", userId: "u2", type: "SOS_MANUAL", level: "HIGH", scenarioId: null, startedAt: "2026-11-23T22:48:00", endedAt: "2026-11-23T23:10:00", peak: null, notified: ["k4"], status: "closed", resolution: "Father reached the user; false press while in a bus", windowSeconds: 0 },
  { id: "AL-1038", userId: "u4", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-23T19:02:00", endedAt: "2026-11-23T19:02:11", peak: 0.31, notified: [], status: "closed", resolution: "User cancelled the check-in after 11 s", windowSeconds: 15 },
  { id: "AL-1037", userId: "u7", type: "SOS_TIMEOUT", level: "HIGH", scenarioId: "struggle", startedAt: "2026-11-22T20:15:00", endedAt: "2026-11-22T20:50:00", peak: 0.94, notified: [], status: "closed", resolution: "Escalated to police helpline 112 by admin; user found safe", windowSeconds: 5 },
  { id: "AL-1036", userId: "u1", type: "SOS_TIMEOUT", level: "HIGH", scenarioId: "night_walk", startedAt: "2026-11-18T22:36:30", endedAt: "2026-11-18T23:05:00", peak: 0.85, notified: ["k1", "k2", "k3"], status: "closed", resolution: "Mother and brother reached the user; she was safe (drill)", windowSeconds: 5 },
  { id: "AL-1035", userId: "u6", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-18T18:11:00", endedAt: "2026-11-18T18:11:07", peak: 0.31, notified: [], status: "closed", resolution: "User cancelled the check-in after 7 s", windowSeconds: 15 },
  { id: "AL-1034", userId: "u3", type: "SOS_TIMEOUT", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-17T17:30:00", endedAt: "2026-11-17T17:40:00", peak: 0.32, notified: ["k5"], status: "closed", resolution: "False alarm: user did not respond to the 15 s check-in (phone in bag)", windowSeconds: 15 },
  { id: "AL-1033", userId: "u5", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-16T18:25:00", endedAt: "2026-11-16T18:25:06", peak: 0.3, notified: [], status: "closed", resolution: "User cancelled the check-in after 6 s", windowSeconds: 15 },
  { id: "AL-1032", userId: "u1", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-15T17:49:00", endedAt: "2026-11-15T17:49:08", peak: 0.32, notified: [], status: "closed", resolution: "User cancelled the check-in after 8 s", windowSeconds: 15 },
  { id: "AL-1031", userId: "u2", type: "SOS_TIMEOUT", level: "HIGH", scenarioId: "forced_entry", startedAt: "2026-11-13T23:10:00", endedAt: "2026-11-13T23:55:00", peak: 0.98, notified: ["k4"], status: "closed", resolution: "Escalated to police; incident report filed (seeded demo case)", windowSeconds: 5 },
  { id: "AL-1030", userId: "u4", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-12T08:05:00", endedAt: "2026-11-12T08:05:10", peak: 0.31, notified: [], status: "closed", resolution: "User cancelled the check-in after 10 s", windowSeconds: 15 },
  { id: "AL-1029", userId: "u7", type: "CHECKIN_CANCELLED", level: "CHECK-IN", scenarioId: "detour", startedAt: "2026-11-10T18:40:00", endedAt: "2026-11-10T18:40:05", peak: 0.3, notified: [], status: "closed", resolution: "User cancelled the check-in after 5 s", windowSeconds: 15 },
];

// notification log (channel, provider) – statuses are mock; delivery latency was not measured in the paper
const providerFor = { sms: "Twilio", push: "Firebase Cloud Messaging", email: "SMTP" };
const notifications = [];
let nid = 5000;
for (const a of alerts) {
  for (const cid of a.notified) {
    const c = contacts.find((k) => k.id === cid);
    for (const ch of ["sms", "push", "email"]) {
      if (!c.channels[ch]) continue;
      const failed = a.id === "AL-1034" && ch === "sms";
      notifications.push({ id: `N-${nid++}`, alertId: a.id, contactId: cid, to: ch === "email" ? c.email : c.phone, channel: ch, provider: providerFor[ch], status: failed ? "failed" : "delivered", at: a.startedAt, error: failed ? "Carrier rejected message (demo)" : null });
    }
  }
}

// ---------- ops data ----------
const services = [
  { id: "api", name: "FastAPI backend", role: "Auth, contacts, SOS lifecycle, alert orchestrator", version: "2.0.0", tech: "FastAPI + Pydantic", paperStatus: "Reference sketch; not deployed", demoStatus: "up" },
  { id: "scoring", name: "Scoring service", role: "Feature extraction and calibrated risk score, separate process", version: "2.1.0", tech: "Python, scikit-learn", paperStatus: "Run in experiments; not deployed as a service", demoStatus: "up" },
  { id: "db", name: "PostgreSQL + PostGIS", role: "Users, contacts, SOS events, location trail", version: "16", tech: "PostgreSQL + PostGIS", paperStatus: "Designed; not connected", demoStatus: "up" },
  { id: "redis", name: "Redis", role: "Short window of recent ticks per session", version: "7", tech: "Redis", paperStatus: "Designed; not connected", demoStatus: "up" },
  { id: "twilio", name: "Twilio SMS", role: "SMS alerts to contacts", version: "—", tech: "Twilio", paperStatus: "No real SMS sent", demoStatus: "up" },
  { id: "fcm", name: "Firebase Cloud Messaging", role: "Push notifications", version: "—", tech: "FCM", paperStatus: "No real push sent", demoStatus: "up" },
  { id: "smtp", name: "E-mail (SMTP)", role: "Fallback channel", version: "—", tech: "SMTP", paperStatus: "No real e-mail sent", demoStatus: "degraded" },
];
const modelRegistry = [
  { id: "mdl-2.1", name: "HGB + isotonic calibration", version: "2.1", trainedOn: "5 simulated datasets (seeds 100–104)", auc: 0.962, status: "active", date: "2026-11-20" },
  { id: "mdl-2.0", name: "Random Forest + Platt", version: "2.0", trainedOn: "seed 100", auc: 0.964, status: "staged", date: "2026-11-18" },
  { id: "mdl-1.0", name: "Logistic Regression (Phase 1)", version: "1.0", trainedOn: "8,000 rule-labelled samples", auc: 0.7445, status: "retired", date: "2026-09-30" },
];
const audit = [
  { id: "AU-9", at: "2026-11-26T10:10:00", actor: "Operations Admin", action: "Opened incident AL-1036 review", target: "AL-1036" },
  { id: "AU-8", at: "2026-11-25T18:30:00", actor: "Model Engineer", action: "Staged model 2.0 (Random Forest + Platt)", target: "mdl-2.0" },
  { id: "AU-7", at: "2026-11-25T11:02:00", actor: "Operations Admin", action: "Suspended account Pooja L.", target: "u8" },
  { id: "AU-6", at: "2026-11-24T21:31:00", actor: "Operations Admin", action: "Escalated AL-1037 to police helpline 112", target: "AL-1037" },
  { id: "AU-5", at: "2026-11-20T16:00:00", actor: "Model Engineer", action: "Activated model 2.1 with tuned thresholds 0.29 / 0.34", target: "mdl-2.1" },
  { id: "AU-4", at: "2026-11-19T09:12:00", actor: "Operations Admin", action: "Approved data export for Divya S.", target: "u2" },
];
const privacyRequests = [
  { id: "PR-3", userId: "u4", type: "Delete motion data", status: "pending", at: "2026-11-25T20:00:00" },
  { id: "PR-2", userId: "u2", type: "Export my data", status: "completed", at: "2026-11-19T08:30:00" },
  { id: "PR-1", userId: "u6", type: "Delete account", status: "pending", at: "2026-11-24T12:20:00" },
];

const config = {
  presets: { phase1: { low: 0.35, high: 0.7, label: "Phase 1 (hand-picked)" }, tuned: { low: 0.29, high: 0.34, label: "Phase 2 (cost-based)" } },
  defaultPreset: "tuned", costFN: 5, costFP: 1, checkinSeconds: 15, highSeconds: 5, tickSeconds: 10, windowTicks: 12, linkExpiryHours: 2, retentionDays: 30, cooldownTicks: 3,
};

// ---------- narrative content ----------
const stats = [
  { label: "Women worldwide with lifetime partner or sexual violence", value: "840 million", source: "WHO, 2025" },
  { label: "Women and girls killed by a partner or family member, 2024", value: "~50,000", source: "UNODC and UN Women, 2025" },
  { label: "Share of female homicides that were domestic, 2024", value: "60%", source: "UNODC and UN Women, 2025" },
  { label: "Reported crimes against women in India, 2022", value: "445,256", source: "NCRB, Crime in India 2022" },
  { label: "Crime rate against women in India, 2022", value: "66.4 per lakh", source: "NCRB" },
  { label: "Reported complaints per hour in India, 2022", value: "51", source: "NCRB" },
];
const phase1 = {
  summary: "Phase 1 proposed a software-only platform: SOS button with live location, plus a Python scoring service and a two-stage alert in which the user confirms a check-in before contacts are notified.",
  pros: ["No dedicated hardware – cheap and easy to adopt", "Decoupled ML module that can be replaced without touching the API", "Check-in idea targets a real problem: false alarms make contacts ignore real alerts", "Manual SOS still works as a baseline"],
  cons: ["Best ROC-AUC only 0.7445", "8,000 samples labelled by our own formula", "Single snapshot, no history", "Uncalibrated scores; thresholds 0.35 and 0.70 picked by hand", "Two-stage alert never tested", "No failure analysis"],
};
const issuesFixes = [
  { issue: "Self-made labels", fix: "Seeded scenario simulator: 4 threat + 6 benign scenarios incl. look-alikes, 3% label noise", result: "5 datasets × 8,000 sessions" },
  { issue: "No history (single snapshot)", fix: "10 sliding-window features added to the 10 snapshot features", result: "Logistic Regression AUC 0.887 → 0.951" },
  { issue: "Weak model evidence (2 models)", fix: "5 classifiers compared on 5 independent datasets", result: "~0.96 AUC for tree models and MLP" },
  { issue: "Uncalibrated scores", fix: "Platt and isotonic calibration; ECE, Brier, log-loss", result: "Logistic Regression ECE 0.068 → 0.020" },
  { issue: "Hand-picked thresholds", fix: "Thresholds derived from a stated cost ratio (missed threat = 5 × false alarm)", result: "Cost per 1,000: 174.4 → 167.5; recall 92.3% → 94.7%" },
  { issue: "Unmeasured check-in", fix: "Monte Carlo comparison of direct vs two-stage alerting", result: "False alarms 9.6% → 1.4%; missed threats 1.4% → 11.2%" },
  { issue: "No failure analysis", fix: "Ablation, noise robustness, permutation importance, explanations, latency", result: "Motion features matter most; scoring ~3.9 ms" },
  { issue: "Backend", fix: "Redesigned on FastAPI with a separate scoring service", result: "Designed, not deployed" },
];
const literature = [
  { system: "WoSApp [Chand 2015]", hardware: "None", trigger: "Manual", fp: "None reported", metric: "Not quantified" },
  { system: "Senthilrajan 2025", hardware: "Wearable", trigger: "Manual", fp: "None reported", metric: "Not quantified" },
  { system: "Wagh et al. 2026", hardware: "Wearable", trigger: "Automated", fp: "Two-sensor agreement", metric: "99.7% accuracy" },
  { system: "RescueNow [Pawar 2025]", hardware: "None", trigger: "Manual", fp: "Confirmation popup", metric: "Not quantified" },
  { system: "Oh and Yoo 2025", hardware: "Watch", trigger: "Automated", fp: "None (single model)", metric: "97.98% accuracy" },
  { system: "Jothi 2025", hardware: "Optional wearable", trigger: "Automated", fp: "Audio plus motion", metric: "95.8% keyword accuracy" },
  { system: "Smart Guardian (Phase 1)", hardware: "None", trigger: "Manual + score", fp: "Check-in (untested)", metric: "0.7445 ROC-AUC" },
  { system: "Smart Guardian 2.0", hardware: "None", trigger: "Manual + score", fp: "Check-in, measured in simulation", metric: "0.951–0.964 ROC-AUC (simulated)", ours: true },
];
const marketProps = [
  { property: "No dedicated hardware", benefit: "No bill of materials or supply chain", status: "By design, not measured" },
  { property: "Separate scoring service", benefit: "Model updates without an app release", status: "Designed, not deployed" },
  { property: "Two-stage alert", benefit: "Fewer false alarms reaching contacts", status: "Measured in simulation only" },
  { property: "Calibrated scores", benefit: "Thresholds with a probability meaning", status: "Shown for the simulated data" },
  { property: "Cost-based thresholds", benefit: "Operating point follows a stated cost", status: "Shown for the simulated data" },
  { property: "Explanations", benefit: "User and contacts can see why an alert fired", status: "Group occlusion tested on examples" },
  { property: "Low-rate on-phone sensing", benefit: "No audio or video capture; less battery and privacy cost", status: "By design, not measured" },
];
const limitations = [
  "All data are simulated. The scenarios encode our own assumptions, so a high AUC shows the pipeline works on data we designed, not how it performs on real incidents.",
  "The alert comparison depends on assumed user behaviour. The cancel probability of a threatened user (10%) is the most important number and has not been measured.",
  "XGBoost, SHAP and a recurrent model were planned but not run; occlusion explanations are cruder than SHAP.",
  "The FastAPI services were not deployed, so end-to-end delivery delay and reliability are unknown.",
  "Location and motion data are sensitive: any real deployment needs informed consent, short retention, on-device processing where possible and a misuse plan (for example a controlling partner with phone access).",
  "A field study must observe ordinary journeys of consenting volunteers and never stage a threat. Fairness across routes, neighbourhoods and phone models must be checked on real data.",
];
const futureWork = [
  "Consented volunteer study to measure how people respond to the prompt",
  "Evaluate XGBoost, SHAP and a recurrent model on that data",
  "Discreet cancel option for threatened users",
  "Pilot the FastAPI stack with real SMS and push delivery",
  "Measure end-to-end delay",
];
const sources = [
  { n: 1, text: "WHO, “Violence against women,” 2025" }, { n: 2, text: "UNODC and UN Women, “Femicides in 2024,” 2025" }, { n: 3, text: "NCRB, “Crime in India 2022”" },
  { n: 4, text: "Wagh et al., Sci. Rep., vol. 16, 2026" }, { n: 5, text: "Oh and Yoo, Appl. Sci., 15(4), 1842, 2025" }, { n: 6, text: "Pawar et al., RescueNow, IJRASET, 2025" }, { n: 7, text: "Platt scaling; Zadrozny and Elkan (isotonic); Elkan, cost-sensitive learning (2001)" },
];

const mock = {
  meta: { app: "Smart Guardian 2.0", team: "D. Sarweshwar, N. Shaktivel, M. Selvam · Guide: Mrs. A. Ramya", institution: "Karpagam Academy of Higher Education, Coimbatore", note: "Seeded mock data for a UI-only demo. Metrics marked 'paper' come from the Phase 2 paper and are simulation results, not real-world performance.", now: "2026-11-26T11:00:00", dataset: { sessions: 8000, threatShare: 35.6, labelNoise: 3, seeds: [100, 101, 102, 103, 104], ticks: 12, tickSeconds: 10, split: "60/20/20" } },
  config, accounts, contacts, sessions, alerts, notifications, services, modelRegistry, audit, privacyRequests,
  scenarios, features, models, reliability, calibration, operatingPoints, policies, cancelSensitivity, userResponseAssumptions, scenarioBehaviour,
  ablation, robustness, latency, explanations, lrCoefficients, usualRoute, home: { x: 14, y: 74, label: "Home" }, work: { x: 84, y: 30, label: "College" },
  stats, phase1, issuesFixes, literature, marketProps, limitations, futureWork, sources,
};
writeFileSync(new URL("../src/data/mock.json", import.meta.url), JSON.stringify(mock, null, 1));
console.log("mock.json written:", Object.keys(mock).length, "top-level keys");
