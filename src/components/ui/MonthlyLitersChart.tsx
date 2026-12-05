"use client";

import { Tooltip } from "antd";
import { formatLiters, formatRupiah } from "@/lib/format";
import type { MonthlyStat } from "../types";

const SHORT_MONTH = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" });
const LONG_MONTH = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function monthDate(key: string): Date {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

/** Kelipatan "bulat" (1 / 2 / 2,5 / 5 × 10ⁿ) supaya garis sumbu Y rapi. */
function niceStep(raw: number): number {
  const exp = 10 ** Math.floor(Math.log10(raw));
  const f = raw / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}

function buildScale(max: number): { top: number; ticks: number[] } {
  if (max <= 0) return { top: 4, ticks: [0, 1, 2, 3, 4] };
  const step = niceStep(max / 4);
  const steps = Math.ceil(max / step - 1e-9);
  return {
    top: step * steps,
    ticks: Array.from({ length: steps + 1 }, (_, i) => i * step),
  };
}

const PLOT_HEIGHT = "h-44 sm:h-52";

/** Grafik kolom sederhana: liter setoran disetujui per bulan. */
export function MonthlyLitersChart({ data }: { data: MonthlyStat[] }) {
  const maxLiters = Math.max(0, ...data.map((d) => d.liters));
  const { top, ticks } = buildScale(maxLiters);
  const totalLiters = data.reduce((sum, d) => sum + d.liters, 0);
  const totalCount = data.reduce((sum, d) => sum + d.count, 0);
  const lastIndex = data.length - 1;
  const peakIndex = maxLiters > 0 ? data.findIndex((d) => d.liters === maxLiters) : -1;
  const toPercent = (value: number) => `${(value / top) * 100}%`;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-2xl font-extrabold tracking-tight text-slate-900">
          {formatLiters(totalLiters)} L
        </span>
        <span className="text-xs text-slate-500">
          dalam {data.length} bulan terakhir · {totalCount} setoran
        </span>
      </div>

      <div className="flex gap-2">
        {/* Sumbu Y */}
        <div className={`relative w-8 shrink-0 ${PLOT_HEIGHT}`} aria-hidden>
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 text-[11px] tabular-nums leading-none text-slate-400"
              style={{ bottom: toPercent(tick) }}
            >
              {formatLiters(tick)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className={`relative ${PLOT_HEIGHT}`}>
            {ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden
                className={`absolute inset-x-0 border-t ${
                  tick === 0 ? "border-slate-300" : "border-slate-100"
                }`}
                style={{ bottom: toPercent(tick) }}
              />
            ))}

            {maxLiters === 0 && (
              <p className="absolute inset-0 m-0 flex items-center justify-center text-xs text-slate-400">
                Belum ada setoran yang disetujui.
              </p>
            )}

            <div className="absolute inset-0 flex">
              {data.map((d, i) => {
                const monthName = LONG_MONTH.format(monthDate(d.month));
                const showValue = d.liters > 0 && (i === lastIndex || i === peakIndex);
                return (
                  <Tooltip
                    key={d.month}
                    trigger={["hover", "focus"]}
                    title={
                      <div className="text-xs leading-relaxed">
                        <div className="font-semibold">{monthName}</div>
                        <div>
                          {formatLiters(d.liters)} L · {d.count} setoran
                        </div>
                        <div>{formatRupiah(d.amount)}</div>
                      </div>
                    }
                  >
                    <div
                      tabIndex={0}
                      aria-label={`${monthName}: ${formatLiters(d.liters)} liter, ${d.count} setoran`}
                      className="group flex h-full flex-1 cursor-default items-end justify-center rounded-md outline-none transition-colors hover:bg-slate-50/70 focus-visible:bg-slate-50/70"
                    >
                      <div
                        className="relative w-5 rounded-t bg-emerald-600 transition-colors group-hover:bg-emerald-700 sm:w-6"
                        style={{ height: toPercent(d.liters), minHeight: d.liters > 0 ? 3 : 0 }}
                      >
                        {showValue && (
                          <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-slate-700">
                            {formatLiters(d.liters)} L
                          </span>
                        )}
                      </div>
                    </div>
                  </Tooltip>
                );
              })}
            </div>
          </div>

          {/* Sumbu X */}
          <div className="mt-2 flex" aria-hidden>
            {data.map((d, i) => (
              <span
                key={d.month}
                className={`flex-1 text-center text-xs ${
                  i === lastIndex ? "font-semibold text-slate-700" : "text-slate-500"
                }`}
              >
                {SHORT_MONTH.format(monthDate(d.month))}
              </span>
            ))}
          </div>
        </div>
      </div>

      <table className="sr-only">
        <caption>Rincian setoran disetujui per bulan</caption>
        <thead>
          <tr>
            <th scope="col">Bulan</th>
            <th scope="col">Liter</th>
            <th scope="col">Setoran</th>
            <th scope="col">Nilai</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <th scope="row">{LONG_MONTH.format(monthDate(d.month))}</th>
              <td>{formatLiters(d.liters)}</td>
              <td>{d.count}</td>
              <td>{formatRupiah(d.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
