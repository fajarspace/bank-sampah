"use client";

import { Coins, Droplets, Leaf, ShieldCheck } from "lucide-react";

export function HeroIllustration({ pricePerLiter }: { pricePerLiter: number }) {
  const formattedPrice = new Intl.NumberFormat("id-ID").format(pricePerLiter);

  return (
    <div className="relative mx-auto w-full max-w-md select-none">
      {/* Soft glowing backdrop */}
      <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-emerald-200/50 via-teal-100/40 to-amber-100/60 blur-2xl" />

      {/* Floating Badge Top Left */}
      <div className="animate-float-slow absolute -left-2 top-5 z-10 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white/95 px-3.5 py-2 shadow-lg backdrop-blur-xs sm:-left-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
          <Droplets className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Nilai Jelantah
          </p>
          <p className="text-xs font-extrabold text-slate-900">
            Rp {formattedPrice} / Liter
          </p>
        </div>
      </div>

      {/* Floating Badge Bottom Right */}
      <div className="animate-float-reverse absolute -right-2 bottom-6 z-10 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white/95 px-3.5 py-2 shadow-lg backdrop-blur-xs sm:-right-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
          <Coins className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Cair Otomatis
          </p>
          <p className="text-xs font-extrabold text-emerald-800">
            DANA • GoPay • OVO
          </p>
        </div>
      </div>

      {/* Main Custom Vector Illustration */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-white via-emerald-50/40 to-teal-50/80 p-5 shadow-md">
        <svg
          viewBox="0 0 400 290"
          className="h-auto w-full"
          role="img"
          aria-label="Ilustrasi daur ulang minyak jelantah menjadi saldo digital dan air bersih"
        >
          <defs>
            <linearGradient id="skyGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.45" />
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
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* Background soft circle */}
          <circle cx="200" cy="145" r="120" fill="url(#skyGlow)" />

          {/* Clean water wave at bottom */}
          <path
            d="M0 245 Q 65 230 130 245 T 260 245 T 400 245 L 400 290 L 0 290 Z"
            fill="url(#waterGrad)"
          />
          <path
            d="M0 258 Q 80 246 160 258 T 320 258 T 400 258 L 400 290 L 0 290 Z"
            fill="#10b981"
            fillOpacity="0.14"
          />

          {/* Decorative Leaves Left */}
          <g className="animate-float-slow" style={{ transformOrigin: "82px 180px" }}>
            <path
              d="M84 220 C52 206, 44 168, 70 144 C94 166, 98 202, 84 220 Z"
              fill="#34d399"
              fillOpacity="0.85"
            />
            <path
              d="M84 220 C76 196, 74 172, 70 144"
              stroke="#065f46"
              strokeWidth="2"
              fill="none"
            />
          </g>

          {/* Decorative Leaves Right */}
          <g className="animate-float-reverse" style={{ transformOrigin: "318px 180px" }}>
            <path
              d="M312 222 C344 206, 352 170, 326 146 C302 168, 298 204, 312 222 Z"
              fill="#10b981"
              fillOpacity="0.85"
            />
            <path
              d="M312 222 C320 198, 322 174, 326 146"
              stroke="#064e3b"
              strokeWidth="2"
              fill="none"
            />
          </g>

          {/* Jerrycan Minyak Jelantah (Tilted / Pouring) */}
          <g transform="translate(88, 34) rotate(14)">
            <rect
              x="0"
              y="18"
              width="74"
              height="92"
              rx="14"
              fill="#fffbeb"
              stroke="#d97706"
              strokeWidth="3"
            />
            {/* Handle */}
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
            {/* Oil Level inside jerrycan */}
            <path
              d="M3 64 Q 24 58 38 64 T 71 64 L 71 96 Q 71 107 60 107 L 14 107 Q 3 107 3 96 Z"
              fill="url(#oilGrad)"
            />
            {/* Nozzle */}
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
              d="M196 100 C196 100, 185 117, 185 124 C185 130.5, 190 135, 196 135 C202 135, 207 130.5, 207 124 C207 117, 196 100, 196 100 Z"
              fill="url(#oilGrad)"
            />
            <circle cx="192" cy="123" r="2.5" fill="#fef3c7" />
          </g>

          {/* Recycling Collection Station / Bio-Tank */}
          <g transform="translate(132, 134)">
            {/* Funnel */}
            <path
              d="M28 0 L108 0 L90 22 L46 22 Z"
              fill="#10b981"
              stroke="#065f46"
              strokeWidth="2.5"
            />
            {/* Main Tank Body */}
            <rect
              x="18"
              y="22"
              width="100"
              height="104"
              rx="18"
              fill="url(#tankGrad)"
              stroke="#064e3b"
              strokeWidth="3"
            />
            {/* Tank Window */}
            <rect
              x="34"
              y="40"
              width="68"
              height="46"
              rx="10"
              fill="#ecfdf5"
              fillOpacity="0.95"
            />
            {/* Eco Recycle Symbol inside window */}
            <circle
              cx="68"
              cy="63"
              r="14"
              fill="none"
              stroke="#059669"
              strokeWidth="3"
              strokeDasharray="22 8"
            />
            <path
              d="M68 53 L74 63 L62 63 Z"
              fill="#f59e0b"
            />
            {/* Progress Bar inside tank */}
            <rect x="34" y="96" width="68" height="10" rx="5" fill="#064e3b" />
            <rect x="36" y="98" width="46" height="6" rx="3" fill="#fbbf24" />
          </g>

          {/* Sparkling Digital Coins rising on the right */}
          <g className="animate-float-slow">
            <circle cx="296" cy="96" r="18" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />
            <circle cx="296" cy="96" r="12" fill="none" stroke="#fef3c7" strokeWidth="1.5" />
            <text
              x="296"
              y="101"
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#78350f"
            >
              Rp
            </text>
          </g>

          <g className="animate-float-reverse">
            <circle cx="332" cy="128" r="13" fill="#34d399" stroke="#065f46" strokeWidth="2" />
            <path
              d="M327 128 L331 132 L338 124"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        <div className="mt-2 flex items-center justify-between rounded-2xl bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <Leaf className="h-4 w-4 text-emerald-600" />
            Ramah Lingkungan &amp; Bebas Sumbatan
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Terverifikasi
          </span>
        </div>
      </div>
    </div>
  );
}
