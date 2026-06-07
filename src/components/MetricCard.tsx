import type { LucideIcon } from "lucide-react";

export function MetricCard({
  label,
  value,
  helper,
  tone = "neutral",
  icon: Icon,
}: {
  label: string;
  value: string;
  helper?: string;
  tone?: "neutral" | "good" | "bad";
  icon?: LucideIcon;
}) {
  const toneStyles =
    tone === "good"
      ? "border-emerald-200 bg-emerald-50/40"
      : tone === "bad"
        ? "border-red-200 bg-red-50/40"
        : "border-slate-200 bg-white";

  const iconStyles =
    tone === "good"
      ? "bg-emerald-100 text-emerald-700"
      : tone === "bad"
        ? "bg-red-100 text-red-700"
        : "bg-slate-100 text-slate-700";

  return (
    <div className={`rounded-lg border ${toneStyles} p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
        </div>
        {Icon ? (
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${iconStyles}`}>
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
      {helper ? <p className="mt-2 text-xs text-slate-500">{helper}</p> : null}
    </div>
  );
}
