import type { ReactNode } from "react";

export function PageIntro({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: ReactNode }) {
  return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{actions && <div className="intro-actions">{actions}</div>}</div>;
}

export function Panel({ title, subtitle, action, children, className = "" }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}

export function Metric({ label, value, unit, tone = "default" }: { label: string; value: string; unit?: string; tone?: "default" | "green" | "amber" | "blue" }) {
  return <div className={`metric-card tone-${tone}`}><span>{label}</span><strong key={value} className="font-mono calculation-updated">{value}</strong>{unit && <small>{unit}</small>}</div>;
}

export function NumberField({ label, value, onChange, suffix, step = "any", min, max, placeholder }: {
  label: string; value: number | ""; onChange: (value: number | "") => void; suffix?: string; step?: string; min?: number; max?: number; placeholder?: string;
}) {
  return <label className="number-field"><span>{label}</span><div className="number-input-wrap"><input type="number" value={value} min={min} max={max} step={step} placeholder={placeholder} onChange={(event) => onChange(event.target.value === "" ? "" : Number(event.target.value))} />{suffix && <small>{suffix}</small>}</div></label>;
}

export function TableEmpty({ children }: { children: ReactNode }) {
  return <div className="empty-state">{children}</div>;
}
