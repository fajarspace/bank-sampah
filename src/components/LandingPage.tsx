"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Layout, Slider, Tag } from "antd";
import {
  ArrowRightOutlined,
  CameraOutlined,
  CheckCircleOutlined,
  DashboardOutlined,
  LoginOutlined,
  UserOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { Droplets, Recycle, Scale, Sparkles, Waves } from "lucide-react";
import { formatLiters, formatRupiah } from "@/lib/format";
import { HeroIllustration } from "./HeroIllustration";
import { InstallAppButton } from "./InstallAppButton";
import { LoginModal } from "./LoginModal";
import { AccentButton } from "./ui/AccentButton";
import { BrandLogo } from "./ui/BrandLogo";
import type { UserProfile } from "./types";

const { Header, Content, Footer } = Layout;

const NAV_LINKS = [
  { href: "#dampak", label: "Dampak Lingkungan" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#mulai", label: "Mulai Setor" },
];

const IMPACT_POINTS: {
  icon: ReactNode;
  iconClass: string;
  title: string;
  desc: string;
}[] = [
  {
    icon: <Waves className="h-5 w-5" />,
    iconClass: "bg-emerald-100 text-emerald-700",
    title: "Melindungi Kualitas Air",
    desc: "Lapisan minyak di permukaan air menghalangi difusi oksigen terlarut (DO) dan cahaya matahari yang dibutuhkan ekosistem perairan.",
  },
  {
    icon: <Droplets className="h-5 w-5" />,
    iconClass: "bg-amber-100 text-amber-700",
    title: "Mencegah Saluran Tersumbat",
    desc: "Lemak dan minyak (FOG) yang mendingin di pipa drainase akan mengeras, memicu penyumbatan, bau tidak sedap, dan genangan.",
  },
  {
    icon: <Recycle className="h-5 w-5" />,
    iconClass: "bg-teal-100 text-teal-700",
    title: "Mendukung Ekonomi Sirkular",
    desc: "Jelantah yang terkumpul terpusat dapat dimanfaatkan kembali sebagai bahan baku biodiesel maupun industri non-pangan yang aman.",
  },
];

const STEPS: { icon: ReactNode; title: string; desc: string }[] = [
  {
    icon: <UserOutlined />,
    title: "Masuk & Atur Profil",
    desc: "Masuk dengan akun Anda lalu isi nomor WhatsApp, alamat, dan e-wallet utama satu kali.",
  },
  {
    icon: <CameraOutlined />,
    title: "Unggah Foto Lokasi",
    desc: "Foto wadah jelantah dan masukkan perkiraan liter. Foto otomatis dikompresi agar hemat kuota.",
  },
  {
    icon: <Scale className="h-4 w-4" />,
    title: "Verifikasi Petugas",
    desc: "Petugas menjemput, mengukur liter aktual, dan menyetujui setoran sehingga saldo langsung masuk.",
  },
  {
    icon: <WalletOutlined />,
    title: "Tarik ke E-Wallet",
    desc: "Ajukan pencairan saldo digital ke DANA, GoPay, OVO, atau ShopeePay kapan saja.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
        {eyebrow}
      </span>
      <h2 className="mb-0 mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mb-0 mt-3 text-[15px] leading-relaxed text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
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
        // Biarkan nilai default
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

  function handleLoginSuccess(user: UserProfile) {
    setCurrentUser(user);
    setLoginOpen(false);
    router.push("/dashboard");
  }

  return (
    <Layout style={{ minHeight: "100vh", background: "#f6f8f5" }}>
      {/* Navbar */}
      <Header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          height: "auto",
          lineHeight: "normal",
          padding: "12px 16px",
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <BrandLogo />

          <nav className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-700"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {currentUser ? (
            <Link href="/dashboard">
              <Button type="primary" icon={<DashboardOutlined />}>
                Dashboard
              </Button>
            </Link>
          ) : (
            <Button
              type="primary"
              icon={<LoginOutlined />}
              onClick={() => setLoginOpen(true)}
            >
              Masuk
            </Button>
          )}
        </div>
      </Header>

      <Content>
        {/* Hero */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-[#f6f8f5] to-[#f6f8f5]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
            <div className="animate-fade-up flex flex-col gap-6">
              <h1 className="m-0 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.14]">
                Ubah Minyak Jelantah Jadi{" "}
                <span className="text-emerald-700">Saldo Digital</span> &amp;
                Cegah Pencemaran Air
              </h1>

              <p className="m-0 max-w-xl text-base leading-relaxed text-slate-600">
                Jangan buang minyak goreng bekas ke wastafel atau selokan. Cukup
                unggah foto lokasi &amp; wadah jelantah, petugas menjemput dan
                menimbang secara transparan, lalu saldo cair ke e-wallet Anda.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  type="primary"
                  size="large"
                  onClick={handleStartAction}
                  icon={<ArrowRightOutlined />}
                  iconPlacement="end"
                >
                  {currentUser ? "Buka Dashboard" : "Mulai Setor Jelantah"}
                </Button>
                <InstallAppButton variant="hero" />
              </div>

              {/* Statistik + Simulasi (tinggi sama) */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="bg-brand-gradient flex flex-col justify-between rounded-2xl p-4 text-white shadow-sm">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    Data Faktual Terkumpul
                  </span>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="text-2xl font-extrabold">
                      {formatLiters(communityTotalLiters)} L
                    </span>
                    <Tag
                      color="gold"
                      style={{ margin: 0, fontWeight: 700, borderRadius: 8 }}
                    >
                      {formatRupiah(pricePerLiter)}/L
                    </Tag>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      Simulasi ({simLiters} L)
                    </span>
                    <span className="text-sm font-extrabold text-emerald-700">
                      {formatRupiah(simLiters * pricePerLiter)}
                    </span>
                  </div>
                  <Slider
                    min={1}
                    max={25}
                    value={simLiters}
                    onChange={setSimLiters}
                    style={{ margin: "10px 4px 2px" }}
                  />
                </div>
              </div>
            </div>

            <div className="animate-fade-up">
              <HeroIllustration pricePerLiter={pricePerLiter} />
            </div>
          </div>
        </section>

        {/* Dampak Lingkungan */}
        <section id="dampak" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
          <SectionHeading
            eyebrow="Perspektif Teknik Lingkungan"
            title="Mengapa Minyak Jelantah Harus Dikelola?"
            description="Minyak goreng bekas termasuk limbah domestik yang berisiko tinggi bila dibuang sembarangan ke saluran pembuangan rumah tangga."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {IMPACT_POINTS.map((point) => (
              <div
                key={point.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${point.iconClass}`}
                >
                  {point.icon}
                </div>
                <h3 className="m-0 text-base font-bold text-slate-900">
                  {point.title}
                </h3>
                <p className="mb-0 mt-2 text-sm leading-relaxed text-slate-600">
                  {point.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Cara Kerja */}
        <section
          id="cara-kerja"
          className="scroll-mt-20 border-y border-slate-200 bg-white py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Alur Sederhana"
              title="4 Langkah Setor Minyak Jelantah"
            />

            <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-slate-200 bg-[#f6f8f5] p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-lg bg-emerald-700 px-2.5 py-0.5 text-xs font-bold text-white">
                      Langkah {index + 1}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-base text-emerald-700 shadow-sm">
                      {step.icon}
                    </span>
                  </div>
                  <h3 className="m-0 text-[15px] font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mb-0 mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    {step.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section id="mulai" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
          <div className="bg-brand-gradient rounded-3xl p-8 text-white shadow-lg sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h2 className="m-0 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Siap Mengumpulkan Minyak Jelantah dari Rumah Anda?
                </h2>
                <p className="mb-0 mt-3 text-sm leading-relaxed text-emerald-100 sm:text-base">
                  Semua catatan volume, harga beli per liter, hingga riwayat
                  penarikan tersimpan transparan. Mulai setor sebagai warga atau
                  kelola verifikasi sebagai petugas.
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
                <InstallAppButton variant="banner" />
                <AccentButton
                  onClick={handleStartAction}
                  icon={currentUser ? <DashboardOutlined /> : <LoginOutlined />}
                >
                  {currentUser ? "Buka Dashboard" : "Masuk ke Aplikasi"}
                </AccentButton>
              </div>
            </div>
          </div>
        </section>
      </Content>

      <Footer
        style={{
          background: "#ffffff",
          borderTop: "1px solid #e2e8f0",
          padding: "24px 16px",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
            <Droplets className="h-4 w-4 text-emerald-700" />
            Bank Jelantah — Proyek Teknik Lingkungan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircleOutlined className="text-emerald-700" />
            Pengumpulan Minyak Jelantah Warga &amp; Pencairan Saldo Digital
          </span>
        </div>
      </Footer>

      <LoginModal
        open={loginOpen}
        googleClientId={googleClientId}
        demoAllowed={demoAllowed}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </Layout>
  );
}
