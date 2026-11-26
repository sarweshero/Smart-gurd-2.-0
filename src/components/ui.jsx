import { useEffect, useState } from "react";
import { cx, LEVEL_COLOR } from "../lib/format";

const ICONS = {
  home: "M3 11 12 3l9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  pulse: "M3 12h4l2-6 4 12 2-6h6",
  users: "M16 11a4 4 0 1 0-8 0M3 21a7 7 0 0 1 18 0M19 8a3 3 0 0 1 0 6M5 8a3 3 0 0 0 0 6",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
  info: "M12 8h.01M11 12h1v5h1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.500-1 8-4 8-9V6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  server: "M4 5h16v5H4zM4 14h16v5H4zM8 7.500h.01M8 16.500h.01",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  file: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  chart: "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3",
  cpu: "M7 7h10v10H7zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  flask: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.700.700 1 1.500 1 2.500h6c0-1 .300-1.800 1-2.500A6 6 0 0 0 12 3z",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6 6 18",
  phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  check: "M5 13l4 4L19 7",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  download: "M12 4v12M7 11l5 5 5-5M5 20h14",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  swap: "M7 7h13l-3-3M17 17H4l3 3",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.500a10 10 0 0 1 14 0M8.500 16a5 5 0 0 1 7 0M12 19.500h.01",
  play: "M7 4v16l13-8z",
  stop: "M6 6h12v12H6z",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  chat: "M4 5h16v11H9l-5 4z",
  zap: "M13 2 4 14h7l-1 8 9-12h-7z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};
export function Icon({ name, size = 20, className, stroke = 1.8 }) {
  return (
    <svg className={cx("icon", className)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] || ICONS.info} />
    </svg>
  );
}

export function Card({ title, subtitle, action, children, className, pad = true }) {
  return (
    <section className={cx("card", className)}>
      {(title || action) && (
        <header className="card-head">
          <div>{title && <h3>{title}</h3>}{subtitle && <p className="muted small">{subtitle}</p>}</div>
          {action}
        </header>
      )}
      <div className={pad ? "card-body" : ""}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}</div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function Badge({ children, tone = "gray", className }) {
  return <span className={cx("badge", `tone-${tone}`, className)}>{children}</span>;
}
export const LevelBadge = ({ level }) => (
  <span className="badge" style={{ background: LEVEL_COLOR[level] + "1f", color: LEVEL_COLOR[level], borderColor: LEVEL_COLOR[level] + "55" }}>{level}</span>
);

export function Stat({ label, value, hint, tone, icon }) {
  return (
    <div className={cx("stat", tone && `stat-${tone}`)}>
      {icon && <span className="stat-icon"><Icon name={icon} /></span>}
      <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div>{hint && <div className="stat-hint">{hint}</div>}</div>
    </div>
  );
}

export function Btn({ children, variant = "primary", size, icon, className, ...rest }) {
  return (
    <button className={cx("btn", `btn-${variant}`, size && `btn-${size}`, className)} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 16 : 18} />}{children}
    </button>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }) {
  return (
    <label className={cx("toggle-row", disabled && "disabled")}>
      <span><span className="toggle-label">{label}</span>{hint && <span className="muted small block">{hint}</span>}</span>
      <input type="checkbox" role="switch" checked={!!checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
    </label>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} className={cx(value === o.value && "on")} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} className={cx(value === t.value && "on")} onClick={() => onChange(t.value)}>{t.label}</button>
      ))}
    </div>
  );
}

export function Modal({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const on = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button></header>
        <div className="modal-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  );
}

export function Table({ columns, rows, onRowClick, empty = "Nothing here yet", dense }) {
  if (!rows.length) return <p className="muted center pad">{empty}</p>;
  return (
    <div className="table-wrap">
      <table className={cx("table", dense && "dense")}>
        <thead><tr>{columns.map((c) => <th key={c.key} style={{ width: c.width, textAlign: c.align }}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} className={cx(onRowClick && "click", r._highlight && "hl")} onClick={() => onRowClick && onRowClick(r)}>
              {columns.map((c) => <td key={c.key} style={{ textAlign: c.align }} data-label={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return <label className="field"><span>{label}</span>{children}{hint && <em>{hint}</em>}</label>;
}

export function ProgressBar({ value, max = 100, tone = "green" }) {
  return <div className="progress"><i className={`tone-${tone}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></div>;
}

export function Note({ children, tone = "info", title }) {
  return <div className={cx("note", `note-${tone}`)}>{title && <strong>{title}</strong>}<div>{children}</div></div>;
}

export function Toast({ toast }) {
  if (!toast) return null;
  return <div className={cx("toast", `toast-${toast.kind}`)} role="status">{toast.text}</div>;
}

export function Avatar({ name, color = "#0f766e", size = 36 }) {
  const ini = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return <span className="avatar" style={{ background: color, width: size, height: size, fontSize: size * 0.38 }}>{ini}</span>;
}

export function useOnline() {
  const [on, setOn] = useState(navigator.onLine);
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener("online", a); window.addEventListener("offline", b);
    return () => { window.removeEventListener("online", a); window.removeEventListener("offline", b); };
  }, []);
  return on;
}
