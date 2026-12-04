"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
  Wallet,
  X,
} from "lucide-react";
import type { EwalletType, UserProfile } from "./types";
import { UserAvatar } from "./UserAvatar";

interface ProfileModalProps {
  open: boolean;
  user: UserProfile;
  isOnboarding: boolean;
  onSaved: (updatedUser: UserProfile) => void;
  onClose?: () => void;
}

const EWALLET_OPTIONS: EwalletType[] = ["DANA", "GoPay", "OVO", "ShopeePay"];

export function ProfileModal({
  open,
  user,
  isOnboarding,
  onSaved,
  onClose,
}: ProfileModalProps) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [ewalletType, setEwalletType] = useState<EwalletType | "">(
    user.default_ewallet_type ?? ""
  );
  const [ewalletNumber, setEwalletNumber] = useState(
    user.default_ewallet_number ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(user.name);
    setPhone(user.phone ?? "");
    setAddress(user.address ?? "");
    setEwalletType(user.default_ewallet_type ?? "");
    setEwalletNumber(user.default_ewallet_number ?? "");
    setError(null);
  }, [open, user]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          defaultEwalletType: ewalletType || null,
          defaultEwalletNumber: ewalletNumber || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan profil.");
      }
      onSaved(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!isOnboarding && onClose) onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal Profil */}
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-emerald-900 to-teal-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3.5">
            <UserAvatar name={user.name} avatarUrl={user.avatar_url} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold leading-tight">
                  {isOnboarding ? "Lengkapi Profil Anda" : "Pengaturan Profil"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-100">
                  {user.role === "admin" ? (
                    <>
                      <ShieldCheck className="h-3 w-3" />
                      Admin
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3" />
                      Warga
                    </>
                  )}
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-100/85">
                <Mail className="h-3 w-3" />
                {user.email}
              </p>
            </div>
          </div>

          {!isOnboarding && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-emerald-100 transition hover:bg-white/15 hover:text-white"
              aria-label="Tutup modal profil"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {isOnboarding && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              Isi <strong>Nomor HP / WhatsApp</strong> dan{" "}
              <strong>Alamat Penjemputan</strong> Anda terlebih dahulu agar
              otomatis terisi saat setor minyak jelantah atau tarik saldo.
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profileName"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <User className="h-4 w-4 text-emerald-600" />
                Nama Lengkap
              </label>
              <input
                id="profileName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="profilePhone"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <Phone className="h-4 w-4 text-emerald-600" />
                Nomor HP / WhatsApp <span className="text-rose-500">*</span>
              </label>
              <input
                id="profilePhone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profileAddress"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
            >
              <MapPin className="h-4 w-4 text-emerald-600" />
              Alamat Lengkap / Patokan Penjemputan{" "}
              <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="profileAddress"
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Contoh: Jl. Melati No. 12 RT 03/05, pagar hijau depan pos ronda"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          {/* E-Wallet Default */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <Wallet className="h-4 w-4 text-emerald-600" />
                E-Wallet Utama (Opsional)
              </div>
              {phone.trim().length >= 8 && (
                <button
                  type="button"
                  onClick={() => setEwalletNumber(phone)}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Samakan dengan No. HP
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {EWALLET_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() =>
                    setEwalletType((prev) => (prev === opt ? "" : opt))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    ewalletType === opt
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="profileEwalletNumber"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                Nomor HP / Akun {ewalletType || "E-Wallet"}
              </label>
              <input
                id="profileEwalletNumber"
                type="tel"
                value={ewalletNumber}
                onChange={(e) => setEwalletNumber(e.target.value)}
                placeholder="081234567890"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            {!isOnboarding && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving
                ? "Menyimpan..."
                : isOnboarding
                ? "Simpan Profil & Lanjutkan"
                : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
