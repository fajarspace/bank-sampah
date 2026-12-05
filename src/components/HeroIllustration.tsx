"use client";

import { Coins, Droplets, Leaf, ShieldCheck } from "lucide-react";
import { formatRupiah } from "@/lib/format";

export function HeroIllustration({ pricePerLiter }: { pricePerLiter: number }) {
  const formattedPrice = formatRupiah(pricePerLiter);

  return (
    <div className="mx-auto w-full max-w-lg select-none">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white p-5 shadow-md">
        {/* Visual Scene */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-emerald-50/70 via-white to-teal-50/70 px-3 pt-3">
          <svg
            viewBox="0 0 400 265"
            className="block h-auto w-full"
            role="img"
            aria-label="Ilustrasi daur ulang minyak jelantah menjadi saldo digital dan air bersih"
          >
            <defs>
              <linearGradient id="skyGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ecfdf5" />
                <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.5" />
              </linearGradient>
              <linearGradient id="oilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="tankGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#047857" />
                <stop offset="100%" stopColor="#0f766e" />
              </linearGradient>
              <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.18" />
              </linearGradient>
            </defs>

            <circle cx="200" cy="135" r="112" fill="url(#skyGlow)" />

            {/* Clean water wave at bottom */}
            <path
              d="M0 225 Q 65 212 130 225 T 260 225 T 400 225 L 400 265 L 0 265 Z"
              fill="url(#waterGrad)"
            />
            <path
              d="M0 238 Q 80 226 160 238 T 320 238 T 400 238 L 400 265 L 0 265 Z"
              fill="#10b981"
              fillOpacity="0.14"
            />

            {/* Decorative Leaves Left */}
            <g className="animate-float-slow" style={{ transformOrigin: "82px 170px" }}>
              <path
                d="M84 205 C54 192, 46 156, 70 134 C94 155, 98 189, 84 205 Z"
                fill="#34d399"
                fillOpacity="0.85"
              />
              <path
                d="M84 205 C76 182, 74 160, 70 134"
                stroke="#065f46"
                strokeWidth="2"
                fill="none"
              />
            </g>

            {/* Decorative Leaves Right */}
            <g className="animate-float-reverse" style={{ transformOrigin: "318px 170px" }}>
              <path
                d="M312 206 C342 192, 350 158, 326 136 C302 156, 298 190, 312 206 Z"
                fill="#10b981"
                fillOpacity="0.85"
              />
              <path
                d="M312 206 C320 184, 322 162, 326 136"
                stroke="#064e3b"
                strokeWidth="2"
                fill="none"
              />
            </g>

            {/* Jerrycan Minyak Jelantah */}
            <g transform="translate(88, 22) rotate(14)">
              <rect
                x="0"
                y="18"
                width="74"
                height="90"
                rx="14"
                fill="#fffbeb"
                stroke="#d97706"
                strokeWidth="3"
              />
              <rect
                x="12"
                y="26"
                width="24"
                height="14"
                rx="6"
                fill="#fef3c7"
                stroke="#d97706"
                strokeWidth="2.5"
              />
              <path
                d="M3 62 Q 24 56 38 62 T 71 62 L 71 94 Q 71 105 60 105 L 14 105 Q 3 105 3 94 Z"
                fill="url(#oilGrad)"
              />
              <rect
                x="50"
                y="4"
                width="16"
                height="16"
                rx="4"
                fill="#f59e0b"
                stroke="#b45309"
                strokeWidth="2"
              />
            </g>

            {/* Animated Falling Oil Droplet */}
            <g className="animate-droplet">
              <path
                d="M196 86 C196 86, 185 103, 185 110 C185 116.5, 190 121, 196 121 C202 121, 207 116.5, 207 110 C207 103, 196 86, 196 86 Z"
                fill="url(#oilGrad)"
              />
              <circle cx="192" cy="109" r="2.5" fill="#fef3c7" />
            </g>

            {/* Recycling Collection Tank */}
            <g transform="translate(132, 120)">
              <path
                d="M28 0 L108 0 L90 22 L46 22 Z"
                fill="#10b981"
                stroke="#065f46"
                strokeWidth="2.5"
              />
              <rect
                x="18"
                y="22"
                width="100"
                height="100"
                rx="18"
                fill="url(#tankGrad)"
                stroke="#064e3b"
                strokeWidth="3"
              />
              <rect
                x="34"
                y="38"
                width="68"
                height="44"
                rx="10"
                fill="#ecfdf5"
                fillOpacity="0.96"
              />
              <circle
                cx="68"
                cy="60"
                r="13"
                fill="none"
                stroke="#059669"
                strokeWidth="3"
                strokeDasharray="22 8"
              />
              <path d="M68 51 L74 61 L62 61 Z" fill="#f59e0b" />
              <rect x="34" y="92" width="68" height="10" rx="5" fill="#064e3b" />
              <rect x="36" y="94" width="46" height="6" rx="3" fill="#fbbf24" />
            </g>

            {/* Sparkling Digital Coins */}
            <g className="animate-float-slow">
              <circle cx="296" cy="84" r="18" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />
              <circle cx="296" cy="84" r="12" fill="none" stroke="#fef3c7" strokeWidth="1.5" />
              <text
                x="296"
                y="89"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#78350f"
              >
                Rp
              </text>
            </g>

            <g className="animate-float-reverse">
              <circle cx="332" cy="116" r="13" fill="#34d399" stroke="#065f46" strokeWidth="2" />
              <path
                d="M327 116 L331 120 L338 112"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>

        {/* Info Cards Neatly Below Illustration (Zero Overlap) */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Droplets className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[11px] font-medium text-slate-500">
                Harga Beli Aktif
              </p>
              <p className="m-0 truncate text-sm font-extrabold text-slate-900">
                {formattedPrice} / L
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Coins className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[11px] font-medium text-slate-500">
                Cair ke E-Wallet
              </p>
              <p className="m-0 truncate text-sm font-extrabold text-emerald-800">
                DANA • GoPay • OVO
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <Leaf className="h-3.5 w-3.5 text-emerald-600" />
            Ramah Lingkungan &amp; Bebas Sumbatan
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Timbang Aktual Petugas
          </span>
        </div>
      </div>
    </div>
  );
}
