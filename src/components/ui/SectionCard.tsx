import type { ReactNode } from "react";
import { Card } from "antd";

interface SectionCardProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Card dengan header custom: judul & deskripsi membungkus (tidak terpotong
 * seperti header bawaan antd Card), `extra` tetap di kanan atas, dan
 * deskripsi memakai lebar penuh di mobile.
 */
export function SectionCard({
  title,
  description,
  icon,
  extra,
  children,
  className,
}: SectionCardProps) {
  return (
    <Card className={className} styles={{ body: { padding: 0 } }}>
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-base text-emerald-700">
                {icon}
              </span>
            )}
            <h3 className="m-0 text-base font-bold leading-snug text-slate-900">
              {title}
            </h3>
          </div>
          {extra && <div className="flex shrink-0 items-center gap-2">{extra}</div>}
        </div>
        {description && (
          <p
            className={`mb-0 mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-[13px] ${
              icon ? "sm:pl-12" : ""
            }`}
          >
            {description}
          </p>
        )}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </Card>
  );
}
