"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Droplets, LogOut, ShieldCheck, User } from "lucide-react";
import { AdminView } from "./AdminView";
import { ProfileModal } from "./ProfileView";
import { UserAvatar } from "./UserAvatar";
import { WargaView } from "./WargaView";
import type { PickupItem, UserProfile, WithdrawalItem } from "./types";

interface AuthMeResponse {
  user: UserProfile | null;
  pricePerLiter: number;
  communityTotalLiters: number;
}

function isProfileComplete(user: UserProfile): boolean {
  return Boolean(user.phone?.trim() && user.address?.trim());
}

export function DashboardApp() {
  const router = useRouter();
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<"warga" | "admin">("warga");
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [pricePerLiter, setPricePerLiter] = useState(6000);
  const [communityTotalLiters, setCommunityTotalLiters] = useState(0);
  const [approvedPickupsCount, setApprovedPickupsCount] = useState(0);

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
    setWargaPickups(data.pickups);
    setWargaWithdrawals(data.withdrawals);
  }, []);

  const loadAdminDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setPricePerLiter(data.pricePerLiter);
    setCommunityTotalLiters(data.communityTotalLiters);
    setApprovedPickupsCount(data.approvedPickupsCount);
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
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8f5]">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm">
          <Droplets className="h-5 w-5 animate-pulse text-emerald-600" />
          Memuat Dashboard Bank Jelantah...
        </div>
      </div>
    );
  }

  const profileNeedsSetup = !isProfileComplete(user);

  return (
    <div className="min-h-screen bg-[#f6f8f5] pb-12">
      {/* Header Dashboard */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 transition hover:opacity-85"
            title="Kembali ke Halaman Utama"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight text-slate-900">
                Bank Jelantah
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Sistem Teknik Lingkungan
              </p>
            </div>
          </Link>

          {user.role === "admin" && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("warga");
                  void loadWargaDashboard();
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === "warga"
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <User className="h-3.5 w-3.5" />
                Mode Warga
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("admin");
                  void loadAdminDashboard();
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === "admin"
                    ? "bg-emerald-700 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Mode Admin
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left transition hover:bg-slate-50"
              title="Pengaturan Profil"
            >
              <UserAvatar
                name={user.name}
                avatarUrl={user.avatar_url}
                className="h-7 w-7 rounded-full border border-emerald-200 object-cover"
                fallbackClassName="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-800"
              />
              <div className="hidden sm:block">
                <p className="text-xs font-bold leading-tight text-slate-900">
                  {user.name}
                </p>
                <p className="text-[10px] leading-tight text-slate-500">
                  {profileNeedsSetup ? "Lengkapi profil" : user.email}
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 sm:hidden">
                Profil
              </span>
              {profileNeedsSetup && (
                <span className="h-2 w-2 rounded-full bg-amber-500" />
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        {mode === "admin" && user.role === "admin" ? (
          <AdminView
            pricePerLiter={pricePerLiter}
            communityTotalLiters={communityTotalLiters}
            approvedPickupsCount={approvedPickupsCount}
            pickups={adminPickups}
            withdrawals={adminWithdrawals}
            onRefresh={refreshActiveData}
          />
        ) : (
          <WargaView
            user={user}
            pricePerLiter={pricePerLiter}
            communityTotalLiters={communityTotalLiters}
            pickups={wargaPickups}
            withdrawals={wargaWithdrawals}
            onRefresh={refreshActiveData}
            onOpenProfile={() => setProfileModalOpen(true)}
          />
        )}
      </main>

      <ProfileModal
        open={profileModalOpen}
        user={user}
        isOnboarding={profileNeedsSetup && user.role !== "admin"}
        onSaved={handleProfileSaved}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}
