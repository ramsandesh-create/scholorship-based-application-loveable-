import type { ReactNode } from "react";

export function PageHeader({
  emoji,
  title,
  subtitle,
}: {
  emoji?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold tracking-tight">
        {emoji ? <span className="mr-2">{emoji}</span> : null}
        {title}
      </h1>
      {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
    </div>
  );
}

const noticeStyles: Record<string, string> = {
  info: "bg-secondary text-secondary-foreground border-border",
  warn: "bg-warning/25 text-warning-foreground border-warning/50",
  success: "bg-success/15 text-success border-success/40",
  error: "bg-destructive/10 text-destructive border-destructive/40",
};

export function Notice({
  kind = "info",
  children,
}: {
  kind?: "info" | "warn" | "success" | "error";
  children: ReactNode;
}) {
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${noticeStyles[kind]}`}>
      {children}
    </div>
  );
}

export function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card px-5 py-4">
      <div className="font-display text-3xl font-bold text-primary">{value}</div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

export function AgentCard({ emoji, title, description }: { emoji: string; title: string; description: string }) {
  return (
    <div className="card card-hover p-5">
      <div className="text-2xl">{emoji}</div>
      <div className="mt-2 font-display text-lg font-bold">{title}</div>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm font-semibold text-primary">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      {label}
    </div>
  );
}
