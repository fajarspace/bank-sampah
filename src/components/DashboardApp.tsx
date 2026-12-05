"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Button, Grid, Layout, Segmented, Spin, Typography } from "antd";
import {
  LogoutOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { AdminView } from "./AdminView";
import { ProfileModal } from "./ProfileView";
import { BrandLogo } from "./ui/BrandLogo";
import { UserAvatar } from "./UserAvatar";
import { WargaView } from "./WargaView";
import type {
  AdminStats,
  PickupItem,
  UserProfile,
  WargaStats,
  WithdrawalItem,
} from "./types";

const { Header, Content } = Layout;
const { Text } = Typography;

interface AuthMeResponse {
  user: UserProfile | null;
  pricePerLiter: number;
  communityTotalLiters: number;
}

const EMPTY_WARGA_STATS: WargaStats = {
  totalEarned: 0,
  approvedCount: 0,
  pendingCount: 0,
  totalWithdrawn: 0,
  pendingWithdrawal: 0,
  monthly: [],
};

const EMPTY_ADMIN_STATS: AdminStats = {
  totalLiters: 0,
  totalEarned: 0,
  approvedCount: 0,
  pendingPickups: 0,
  totalWithdrawn: 0,
  pendingWithdrawals: 0,
  wargaCount: 0,
  activeWarga: 0,
  monthly: [],
};

function isProfileComplete(user: UserProfile): boolean {
  return Boolean(user.phone?.trim() && user.address?.trim());
}

export function DashboardApp() {
  const router = useRouter();
  const screens = Grid.useBreakpoint();
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<"warga" | "admin">("warga");
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [pricePerLiter, setPricePerLiter] = useState(6000);
  const [communityTotalLiters, setCommunityTotalLiters] = useState(0);
  const [wargaStats, setWargaStats] = useState<WargaStats>(EMPTY_WARGA_STATS);
  const [adminStats, setAdminStats] = useState<AdminStats>(EMPTY_ADMIN_STATS);

  const [wargaPickups, setWargaPickups] = useState<PickupItem[]>([]);
  const [wargaWithdrawals, setWargaWithdrawals] = useState<WithdrawalItem[]>([]);
  const [adminPickups, setAdminPickups] = useState<PickupItem[]>([]);
  const [adminWithdrawals, setAdminWithdrawals] = useState<WithdrawalItem[]>([]);

  const loadWargaDashboard = useCallback(async () => {
    const res = await fetch("/api/warga/dashboard", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setUser(data.user);
    setPricePerLiter(data.pricePerLiter);
    setCommunityTotalLiters(data.communityTotalLiters);
    setWargaStats(data.stats);
    setWargaPickups(data.pickups);
    setWargaWithdrawals(data.withdrawals);
  }, []);

  const loadAdminDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setPricePerLiter(data.pricePerLiter);
    setCommunityTotalLiters(data.communityTotalLiters);
    setAdminStats(data.stats);
    setAdminPickups(data.pickups);
    setAdminWithdrawals(data.withdrawals);
  }, []);

  const refreshActiveData = useCallback(async () => {
    await loadWargaDashboard();
    if (user?.role === "admin") {
      await loadAdminDashboard();
    }
  }, [loadAdminDashboard, loadWargaDashboard, user?.role]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = (await res.json()) as AuthMeResponse;
        if (!active) return;

        if (!data.user) {
          router.replace("/");
          return;
        }

        setUser(data.user);
        setPricePerLiter(data.pricePerLiter);
        setCommunityTotalLiters(data.communityTotalLiters);

        if (data.user.role === "admin") {
          setMode("admin");
          setProfileModalOpen(false);
        } else {
          setMode("warga");
          setProfileModalOpen(!isProfileComplete(data.user));
        }

        await loadWargaDashboard();
        if (data.user.role === "admin") {
          await loadAdminDashboard();
        }
      } finally {
        if (active) setBooting(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadAdminDashboard, loadWargaDashboard, router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  }

  function handleProfileSaved(updatedUser: UserProfile) {
    setUser(updatedUser);
    setProfileModalOpen(false);
  }

  if (booting || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f6f8f5]">
        <Spin size="large" />
        <Text type="secondary">Memuat Dashboard Bank Jelantah...</Text>
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  // Hanya warga yang wajib melengkapi profil (lihat onboarding di ProfileModal)
  const profileNeedsSetup = !isAdmin && !isProfileComplete(user);

  function handleModeChange(next: "warga" | "admin") {
    setMode(next);
    void (next === "admin" ? loadAdminDashboard() : loadWargaDashboard());
  }

  const renderModeSwitch = (block: boolean) => (
    <Segmented<"warga" | "admin">
      block={block}
      value={mode}
      onChange={handleModeChange}
      options={[
        { label: "Mode Warga", value: "warga", icon: <UserOutlined /> },
        {
          label: "Mode Admin",
          value: "admin",
          icon: <SafetyCertificateOutlined />,
        },
      ]}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh", background: "#f6f8f5" }}>
      <Header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          height: "auto",
          lineHeight: "normal",
          padding: "10px 16px",
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Link
            href="/"
            className="min-w-0 transition-opacity hover:opacity-80"
            title="Kembali ke Halaman Utama"
          >
            <BrandLogo subtitle="Sistem Teknik Lingkungan" />
          </Link>

          {isAdmin && (
            <div className="hidden md:block">{renderModeSwitch(false)}</div>
          )}

          <div className="flex shrink-0 items-center gap-2">
            <Badge dot={profileNeedsSetup} color="gold" offset={[-4, 4]}>
              <Button
                onClick={() => setProfileModalOpen(true)}
                aria-label="Buka profil"
                style={{
                  paddingInline: 6,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <UserAvatar
                  name={user.name}
                  avatarUrl={user.avatar_url}
                  className="h-7 w-7 rounded-full border border-emerald-200 object-cover"
                  fallbackClassName="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-extrabold text-emerald-800"
                />
                <span className="hidden max-w-[180px] pr-1.5 text-left leading-tight sm:block">
                  <span className="block truncate text-xs font-bold text-slate-900">
                    {user.name}
                  </span>
                  <span className="block truncate text-[10px] font-medium text-slate-500">
                    {profileNeedsSetup ? "Lengkapi profil" : user.email}
                  </span>
                </span>
              </Button>
            </Badge>

            <Button
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              aria-label="Keluar"
              title="Keluar"
            >
              {screens.sm ? "Keluar" : null}
            </Button>
          </div>
        </div>

        {isAdmin && (
          <div className="mx-auto mt-2.5 max-w-5xl md:hidden">
            {renderModeSwitch(true)}
          </div>
        )}
      </Header>

      <Content className="mx-auto w-full max-w-5xl px-4 pb-12 pt-5 sm:px-6 sm:pt-6">
        {mode === "admin" && isAdmin ? (
          <AdminView
            pricePerLiter={pricePerLiter}
            stats={adminStats}
            pickups={adminPickups}
            withdrawals={adminWithdrawals}
            onRefresh={refreshActiveData}
          />
        ) : (
          <WargaView
            user={user}
            pricePerLiter={pricePerLiter}
            communityTotalLiters={communityTotalLiters}
            stats={wargaStats}
            pickups={wargaPickups}
            withdrawals={wargaWithdrawals}
            onRefresh={refreshActiveData}
            onOpenProfile={() => setProfileModalOpen(true)}
          />
        )}
      </Content>

      <ProfileModal
        open={profileModalOpen}
        user={user}
        isOnboarding={profileNeedsSetup}
        onSaved={handleProfileSaved}
        onClose={() => setProfileModalOpen(false)}
      />
    </Layout>
  );
}
