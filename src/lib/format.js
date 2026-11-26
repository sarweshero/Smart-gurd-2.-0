import mock from "../data/mock.json";

export const cx = (...a) => a.filter(Boolean).join(" ");

export function fmtDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });
}
export function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
export function fmtTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
export function timeAgo(iso, nowIso = mock.meta.now) {
  const s = (new Date(nowIso) - new Date(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}
export const pct = (v, d = 1) => `${Number(v).toFixed(d)}%`;
export const num = (v, d = 3) => Number(v).toFixed(d);

export const LEVEL_COLOR = { LOW: "#15803d", "CHECK-IN": "#d97706", HIGH: "#dc2626" };
export const levelFor = (score, th) => (score >= th.high ? "HIGH" : score >= th.low ? "CHECK-IN" : "LOW");

export const scenarioById = (id) => mock.scenarios.find((s) => s.id === id);
export const accountById = (id) => mock.accounts.find((a) => a.id === id);

export const ROLE_LABEL = { user: "User", contact: "Emergency contact", admin: "Admin", ml: "ML engineer" };
export const ALERT_TYPE_LABEL = {
  SOS_TIMEOUT: "SOS sent – check-in not answered",
  SOS_MANUAL: "SOS sent – manual",
  CHECKIN_CANCELLED: "Check-in cancelled by user",
};

export function randomId(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}
export function token() {
  return Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
}

export function smsText(user, link, expiresHours) {
  return `Smart Guardian: ${user} may need help. Live location: ${link} (link expires in ${expiresHours} h). Please call her now.`;
}

export function download(filename, data) {
  const blob = new Blob([typeof data === "string" ? data : JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
