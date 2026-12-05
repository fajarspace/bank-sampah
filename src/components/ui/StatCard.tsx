import type { ReactNode } from "react";

const TONE_CLASSES = {
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  sky: "bg-sky-50 text-sky-700",
  slate: "bg-slate-100 text-slate-600",
} as const;

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  hint?: ReactNode;
  tone?: keyof typeof TONE_CLASSES;
}

/** Kartu angka ringkas: label, nilai utama, dan keterangan singkat. */
export function StatCard({ label, value, icon, hint, tone = "emerald" }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium leading-snug text-slate-500 sm:text-[13px]">
          {label}
        </span>
        <span
          className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:flex ${TONE_CLASSES[tone]}`}
          aria-hidden
        >
          {icon}
        </span>
      </div>
      <p className="m-0 break-words text-lg font-extrabold leading-tight tracking-tight text-slate-900 sm:text-2xl">
        {value}
      </p>
      {hint && <p className="m-0 text-xs leading-snug text-slate-500">{hint}</p>}
    </div>
  );
}
