"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Droplets,
  LayoutDashboard,
  LogIn,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  User,
  Wallet,
  Waves,
  X,
} from "lucide-react";
import { formatLiters, formatRupiah } from "@/lib/format";
import { HeroIllustration } from "./HeroIllustration";
import type { UserProfile } from "./types";

interface GoogleCredentialResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: number;
              text?: string;
              shape?: "rectangular" | "pill";
            }
          ) => void;
        };
      };
    };
  }
}

interface LandingPageProps {
  initialUser?: UserProfile | null;
  initialGoogleClientId?: string | null;
  initialDemoAllowed?: boolean;
  initialPricePerLiter?: number;
  initialCommunityTotalLiters?: number;
}

export function LandingPage({
  initialUser = null,
  initialGoogleClientId = null,
  initialDemoAllowed = true,
  initialPricePerLiter = 6000,
  initialCommunityTotalLiters = 0,
}: LandingPageProps) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(initialUser);
  const [googleClientId, setGoogleClientId] = useState<string | null>(
    initialGoogleClientId
  );
  const [demoAllowed, setDemoAllowed] = useState(initialDemoAllowed);
  const [pricePerLiter, setPricePerLiter] = useState(initialPricePerLiter);
  const [communityTotalLiters, setCommunityTotalLiters] = useState(
    initialCommunityTotalLiters
  );

  const [loginOpen, setLoginOpen] = useState(false);
  const [simLiters, setSimLiters] = useState(5);
  const [loading, setLoading] = useState<"google" | "warga" | "admin" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setCurrentUser(data.user ?? null);
        setGoogleClientId(data.googleClientId ?? null);
        setDemoAllowed(Boolean(data.demoAllowed));
        if (typeof data.pricePerLiter === "number") {
          setPricePerLiter(data.pricePerLiter);
        }
        if (typeof data.communityTotalLiters === "number") {
          setCommunityTotalLiters(data.communityTotalLiters);
        }
      } catch {
        // Biarkan nilai default jika fetch gagal
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleStartAction() {
    if (currentUser) {
      router.push("/dashboard");
    } else {
      setLoginOpen(true);
    }
  }

  useEffect(() => {
    if (!loginOpen || !googleClientId || !googleBtnRef.current) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response.credential) return;
          setError(null);
          setLoading("google");
          try {
            const res = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || "Login Google gagal.");
            }
            setCurrentUser(data.user);
            setLoginOpen(false);
            router.push("/dashboard");
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Login Google gagal."
            );
          } finally {
            setLoading(null);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 300,
        text: "signin_with",
        shape: "rectangular",
      });
    };

    if (existingScript && window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const script = existingScript ?? document.createElement("script");
    if (!existingScript) {
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", initGoogleButton);
    return () => {
      script.removeEventListener("load", initGoogleButton);
    };
  }, [loginOpen, googleClientId, router]);

  async function handleDemoLogin(account: "warga" | "admin") {
    setError(null);
    setLoading(account);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk ke akun demo.");
      }
      setCurrentUser(data.user);
      setLoginOpen(false);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal masuk ke akun demo."
      );
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight text-slate-900">
                Bank Jelantah
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Teknik Lingkungan
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <a href="#dampak" className="transition hover:text-emerald-700">
              Dampak Lingkungan
            </a>
            <a href="#cara-kerja" className="transition hover:text-emerald-700">
              Cara Kerja
            </a>
            <a href="#keunggulan" className="transition hover:text-emerald-700">
              Keunggulan
            </a>
          </nav>

          {currentUser ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <LayoutDashboard className="h-4 w-4" />
              Buka Dashboard
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <LogIn className="h-4 w-4" />
              Masuk
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-emerald-50/70 via-[#f6f8f5] to-[#f6f8f5]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="animate-fade-up space-y-6 lg:col-span-6">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Ubah Minyak Jelantah Jadi{" "}
              <span className="text-emerald-700">Saldo Digital</span> &amp;
              Cegah Pencemaran Air
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Jangan buang minyak goreng bekas ke wastafel atau selokan. Cukup
              unggah foto lokasi &amp; wadah jelantah, petugas menjemput dan
              menimbang secara transparan, lalu saldo cair ke e-wallet Anda.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartAction}
                className="group inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-lg"
              >
                {currentUser ? "Buka Dashboard" : "Mulai Setor Jelantah"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <a
                href="#cara-kerja"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Lihat Cara Kerja
              </a>
            </div>

            {/* Statistik Faktual & Simulasi Ringkas */}
            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-900 to-teal-900 p-4 text-white shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                  Data Faktual Terkumpul
                </p>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <p className="text-2xl font-extrabold">
                    {formatLiters(communityTotalLiters)} L
                  </p>
                  <p className="text-xs font-bold text-amber-300">
                    {formatRupiah(pricePerLiter)}/L
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    Simulasi ({simLiters} L)
                  </span>
                  <span className="font-extrabold text-emerald-700">
                    {formatRupiah(simLiters * pricePerLiter)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={simLiters}
                  onChange={(e) => setSimLiters(Number(e.target.value))}
                  className="mt-2.5 w-full accent-emerald-700"
                  aria-label="Simulasi jumlah liter minyak jelantah"
                />
              </div>
            </div>
          </div>

          {/* Hero Ilustrasi Animasi */}
          <div className="animate-fade-up lg:col-span-6">
            <HeroIllustration pricePerLiter={pricePerLiter} />
          </div>
        </div>
      </section>

      {/* Dampak Teknik Lingkungan */}
      <section id="dampak" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Perspektif Teknik Lingkungan
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Mengapa Minyak Jelantah Harus Dikelola?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Minyak goreng bekas termasuk limbah domestik yang berisiko tinggi
            bila dibuang sembarangan ke saluran pembuangan rumah tangga.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-1.5 hover:border-emerald-200 hover:shadow-lg">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
              <Waves className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Melindungi Kualitas Air
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Lapisan minyak di permukaan air menghalangi difusi oksigen
              terlarut (DO) dan cahaya matahari yang dibutuhkan ekosistem
              perairan.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-1.5 hover:border-amber-200 hover:shadow-lg">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-transform duration-300 group-hover:scale-110">
              <Droplets className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Mencegah Saluran Tersumbat
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Lemak dan minyak (FOG) yang mendingin di pipa drainase akan
              mengeras, memicu penyumbatan, bau tidak sedap, dan genangan.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-1.5 hover:border-teal-200 hover:shadow-lg">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700 transition-transform duration-300 group-hover:scale-110">
              <Recycle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Mendukung Ekonomi Sirkular
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Jelantah yang terkumpul terpusat dapat dimanfaatkan kembali sebagai
              bahan baku biodiesel maupun industri non-pangan yang aman.
            </p>
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section
        id="cara-kerja"
        className="border-y border-slate-200/80 bg-white py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Alur Sederhana
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              4 Langkah Setor Minyak Jelantah
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="group rounded-2xl border border-slate-200 bg-[#f6f8f5] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-xs font-extrabold text-white transition-transform group-hover:scale-110">
                  1
                </span>
                <User className="h-5 w-5 text-emerald-700" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Masuk &amp; Atur Profil
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Masuk dengan akun Anda lalu isi nomor WhatsApp, alamat, dan
                e-wallet utama satu kali.
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-[#f6f8f5] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-xs font-extrabold text-white transition-transform group-hover:scale-110">
                  2
                </span>
                <Camera className="h-5 w-5 text-emerald-700" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Unggah Foto Lokasi
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Foto wadah jelantah dan masukkan perkiraan liter. Foto otomatis
                dikompresi agar hemat kuota.
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-[#f6f8f5] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-xs font-extrabold text-white transition-transform group-hover:scale-110">
                  3
                </span>
                <Scale className="h-5 w-5 text-emerald-700" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Verifikasi Petugas
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Petugas menjemput, mengukur liter aktual, dan menyetujui setoran
                sehingga saldo langsung masuk.
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-[#f6f8f5] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-xs font-extrabold text-white transition-transform group-hover:scale-110">
                  4
                </span>
                <Wallet className="h-5 w-5 text-emerald-700" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Tarik ke E-Wallet
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Ajukan pencairan saldo digital ke DANA, GoPay, OVO, atau
                ShopeePay kapan saja.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Keunggulan & CTA */}
      <section id="keunggulan" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-8 text-white shadow-xl sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Siap Mengumpulkan Minyak Jelantah dari Rumah Anda?
              </h2>
              <p className="text-sm leading-relaxed text-emerald-100 sm:text-base">
                Semua catatan volume, harga beli per liter, hingga riwayat
                penarikan tersimpan transparan. Mulai setor sebagai warga atau
                kelola verifikasi sebagai petugas.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <button
                type="button"
                onClick={handleStartAction}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
              >
                {currentUser ? (
                  <>
                    <LayoutDashboard className="h-4 w-4" />
                    Buka Dashboard
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Masuk ke Aplikasi
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Droplets className="h-4 w-4 text-emerald-700" />
            Bank Jelantah — Proyek Teknik Lingkungan
          </div>
          <p>Pengumpulan Minyak Jelantah Warga &amp; Pencairan Saldo Digital</p>
        </div>
      </footer>

      {/* Modal Login */}
      {loginOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setLoginOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLoginOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup dialog login"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
                <Droplets className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Masuk ke Bank Jelantah
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Satu aplikasi untuk Warga penyetor dan Petugas verifikator.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            {googleClientId ? (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div ref={googleBtnRef} />
                </div>
                {loading === "google" && (
                  <p className="text-center text-xs text-slate-500">
                    Memverifikasi akun Google...
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800">
                <strong>Google OAuth belum diisi</strong> (
                <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> kosong). Silakan masuk
                menggunakan akun demo di bawah ini.
              </div>
            )}

            {demoAllowed && (
              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
                <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Masuk Cepat (Mode Demo)
                </p>
                <button
                  type="button"
                  disabled={loading !== null}
                  onClick={() => handleDemoLogin("warga")}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <User className="h-4 w-4 text-emerald-600" />
                  {loading === "warga"
                    ? "Memuat akun Warga..."
                    : "Masuk sebagai Warga (Budi Santoso)"}
                </button>
                <button
                  type="button"
                  disabled={loading !== null}
                  onClick={() => handleDemoLogin("admin")}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {loading === "admin"
                    ? "Memuat akun Admin..."
                    : "Masuk sebagai Admin / Petugas"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
