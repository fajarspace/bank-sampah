import { Droplets } from "lucide-react";

const MARK_SIZES = {
  sm: { box: "h-9 w-9 rounded-xl", icon: "h-5 w-5" },
  lg: { box: "h-12 w-12 rounded-xl", icon: "h-6 w-6" },
} as const;

export function BrandMark({ size = "sm" }: { size?: keyof typeof MARK_SIZES }) {
  const s = MARK_SIZES[size];
  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-emerald-700 text-white shadow-sm ${s.box}`}
    >
      <Droplets className={s.icon} />
    </span>
  );
}

interface BrandLogoProps {
  subtitle?: string;
}

export function BrandLogo({ subtitle = "Teknik Lingkungan" }: BrandLogoProps) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className="min-w-0">
        <span className="block truncate text-sm font-extrabold leading-tight text-slate-900">
          Bank Jelantah
        </span>
        <span className="block truncate text-[11px] font-medium text-slate-500">
          {subtitle}
        </span>
      </span>
    </span>
  );
}
