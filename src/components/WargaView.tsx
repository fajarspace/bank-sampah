"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  Droplets,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Phone,
  Send,
  Wallet,
  X,
  XCircle,
  ArrowDownToLine,
} from "lucide-react";
import { compressPickupPhoto } from "@/lib/image-compress";
import { formatDateTime, formatLiters, formatRupiah } from "@/lib/format";
import type { PickupItem, UserProfile, WithdrawalItem } from "./types";

interface WargaViewProps {
  user: UserProfile;
  pricePerLiter: number;
  communityTotalLiters: number;
  pickups: PickupItem[];
  withdrawals: WithdrawalItem[];
  onRefresh: () => Promise<void>;
  onOpenProfile: () => void;
}

const EWALLET_OPTIONS: Array<WithdrawalItem["ewallet_type"]> = [
  "DANA",
  "GoPay",
  "OVO",
  "ShopeePay",
];

export function WargaView({
  user,
  pricePerLiter,
  communityTotalLiters,
  pickups,
  withdrawals,
  onRefresh,
  onOpenProfile,
}: WargaViewProps) {
  // Form setor state (otomatis terisi dari profil user)
  const [photoData, setPhotoData] = useState<string>("");
  const [photoInfo, setPhotoInfo] = useState<string>("");
  const [compressing, setCompressing] = useState(false);
  const [addressNote, setAddressNote] = useState(user.address ?? "");
  const [whatsapp, setWhatsapp] = useState(user.phone ?? "");
  const [estimatedLiters, setEstimatedLiters] = useState("");
  const [submittingPickup, setSubmittingPickup] = useState(false);
  const [pickupMessage, setPickupMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // History tab state
  const [historyTab, setHistoryTab] = useState<"setoran" | "penarikan">("setoran");

  // Modal Tarik E-Wallet state
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [ewalletType, setEwalletType] = useState<WithdrawalItem["ewallet_type"]>(
    user.default_ewallet_type ?? "DANA"
  );
  const [ewalletNumber, setEwalletNumber] = useState(
    user.default_ewallet_number ?? user.phone ?? ""
  );
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [submittingWithdraw, setSubmittingWithdraw] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  // Lightbox photo preview
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Sinkronkan default form saat profil diperbarui
  useEffect(() => {
    setAddressNote((prev) => (prev.trim() === "" ? user.address ?? "" : prev));
    setWhatsapp((prev) => (prev.trim() === "" ? user.phone ?? "" : prev));
    if (user.default_ewallet_type) {
      setEwalletType(user.default_ewallet_type);
    }
    setEwalletNumber((prev) =>
      prev.trim() === "" ? user.default_ewallet_number ?? user.phone ?? "" : prev
    );
  }, [user.address, user.default_ewallet_number, user.default_ewallet_type, user.phone]);

  const estimatedRupiah =
    Number(estimatedLiters) > 0
      ? Math.round(Number(estimatedLiters) * pricePerLiter)
      : 0;

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPickupMessage(null);
    setCompressing(true);
    try {
      const result = await compressPickupPhoto(file);
      setPhotoData(result.dataUrl);
      const kb = (result.sizeBytes / 1024).toFixed(1);
      setPhotoInfo(`${result.width}×${result.height}px • ${kb} KB (JPEG terkompresi)`);
    } catch (err) {
      setPickupMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memproses foto.",
      });
    } finally {
      setCompressing(false);
    }
  }

  async function handleSubmitPickup(e: FormEvent) {
    e.preventDefault();
    setPickupMessage(null);
    setSubmittingPickup(true);
    try {
      const res = await fetch("/api/pickups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photoData,
          addressNote,
          whatsapp,
          estimatedLiters: Number(estimatedLiters),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim setoran.");
      }
      setPhotoData("");
      setPhotoInfo("");
      setAddressNote(user.address ?? "");
      setWhatsapp(user.phone ?? "");
      setEstimatedLiters("");
      setPickupMessage({
        type: "success",
        text: "Ajuan setoran berhasil dikirim! Petugas akan mengecek foto dan menjemput jelantah Anda.",
      });
      await onRefresh();
    } catch (err) {
      setPickupMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengirim setoran.",
      });
    } finally {
      setSubmittingPickup(false);
    }
  }

  async function handleSubmitWithdraw(e: FormEvent) {
    e.preventDefault();
    setWithdrawError(null);
    setSubmittingWithdraw(true);
    try {
      const res = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ewalletType,
          ewalletNumber,
          amount: Number(withdrawAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengajukan penarikan.");
      }
      setWithdrawOpen(false);
      setEwalletNumber(user.default_ewallet_number ?? user.phone ?? "");
      setWithdrawAmount("");
      setHistoryTab("penarikan");
      await onRefresh();
    } catch (err) {
      setWithdrawError(
        err instanceof Error ? err.message : "Gagal mengajukan penarikan."
      );
    } finally {
      setSubmittingWithdraw(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Bagian Atas — Ringkasan Dompet */}
      <section className="overflow-hidden rounded-2xl border border-emerald-800/15 bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 text-white shadow-md">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Saldo Digital Anda
            </p>
            <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {formatRupiah(user.balance)}
            </p>
            <p className="text-xs text-emerald-100/80">
              Kurs aktif saat ini:{" "}
              <span className="font-semibold text-white">
                {formatRupiah(pricePerLiter)} / liter
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                <Droplets className="h-3.5 w-3.5" />
                Jelantah Disetor
              </div>
              <p className="mt-0.5 text-lg font-bold">
                {formatLiters(user.total_liters)} Liter
              </p>
            </div>

            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Total Komunitas
              </div>
              <p className="mt-0.5 text-lg font-bold">
                {formatLiters(communityTotalLiters)} Liter
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setWithdrawError(null);
                setEwalletType(user.default_ewallet_type ?? "DANA");
                setEwalletNumber(user.default_ewallet_number ?? user.phone ?? "");
                setWithdrawOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
            >
              <ArrowDownToLine className="h-4 w-4" />
              Tarik ke E-Wallet
            </button>
          </div>
        </div>
      </section>

      {/* Bagian Tengah — Form Unggah Foto Lokasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Setor Minyak Jelantah
            </h2>
            <p className="text-sm text-slate-500">
              Alamat & nomor WhatsApp otomatis terisi dari profil Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Pencil className="h-3.5 w-3.5 text-emerald-600" />
            Ubah Profil
          </button>
        </div>

        {pickupMessage && (
          <div
            className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
              pickupMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {pickupMessage.text}
          </div>
        )}

        <form onSubmit={handleSubmitPickup} className="grid gap-5 md:grid-cols-12">
          {/* Upload Foto */}
          <div className="md:col-span-5">
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Foto Lokasi / Wadah Jelantah
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
              />
              {photoData ? (
                <div className="w-full space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoData}
                    alt="Pratinjau foto lokasi"
                    className="mx-auto max-h-48 w-full rounded-lg object-cover"
                  />
                  <p className="text-xs font-medium text-emerald-700">
                    {photoInfo} • Klik untuk ganti foto
                  </p>
                </div>
              ) : (
                <div className="py-6">
                  <Camera className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
                  <p className="text-sm font-semibold text-slate-700">
                    {compressing ? "Mengompresi foto..." : "Ambil / Pilih Foto"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Otomatis diperkecil ke maks. 600px (~40–80 KB)
                  </p>
                </div>
              )}
            </label>
          </div>

          {/* Input Teks */}
          <div className="space-y-4 md:col-span-7">
            <div>
              <label
                htmlFor="addressNote"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <MapPin className="h-4 w-4 text-emerald-600" />
                Patokan Alamat Penjemputan
              </label>
              <textarea
                id="addressNote"
                required
                rows={2}
                value={addressNote}
                onChange={(e) => setAddressNote(e.target.value)}
                placeholder="Contoh: Jl. Melati No. 12 RT 03/05, pagar hijau depan pos ronda"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="whatsapp"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                >
                  <Phone className="h-4 w-4 text-emerald-600" />
                  Nomor WhatsApp
                </label>
                <input
                  id="whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="estimatedLiters"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                >
                  <Droplets className="h-4 w-4 text-emerald-600" />
                  Perkiraan Volume (Liter)
                </label>
                <input
                  id="estimatedLiters"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="500"
                  required
                  value={estimatedLiters}
                  onChange={(e) => setEstimatedLiters(e.target.value)}
                  placeholder="Contoh: 2.5"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 sm:flex-row sm:items-center">
              <div className="text-xs text-slate-600">
                Estimasi saldo (final sesuai timbangan petugas):{" "}
                <span className="font-bold text-emerald-700">
                  {formatRupiah(estimatedRupiah)}
                </span>
              </div>
              <button
                type="submit"
                disabled={submittingPickup || compressing || !photoData}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submittingPickup ? "Mengirim..." : "Kirim Ajuan Setoran"}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Bagian Bawah — Riwayat Sederhana */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Riwayat Transaksi</h2>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setHistoryTab("setoran")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                historyTab === "setoran"
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Setoran ({pickups.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab("penarikan")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                historyTab === "penarikan"
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Penarikan ({withdrawals.length})
            </button>
          </div>
        </div>

        {historyTab === "setoran" ? (
          pickups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
              Belum ada riwayat setoran minyak jelantah.
            </div>
          ) : (
            <div className="space-y-3">
              {pickups.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto(item.photo_data)}
                      className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                      title="Klik untuk perbesar foto"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photo_data}
                        alt="Foto lokasi"
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition group-hover:opacity-100">
                        <ImageIcon className="h-4 w-4 text-white" />
                      </span>
                    </button>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} />
                        <span className="text-xs text-slate-400">
                          {formatDateTime(item.created_at)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.address_note}
                      </p>
                      <p className="text-xs text-slate-500">
                        Perkiraan: {formatLiters(item.estimated_liters)} L
                        {item.actual_liters !== null && (
                          <>
                            {" "}
                            •{" "}
                            <span className="font-semibold text-emerald-700">
                              Aktual: {formatLiters(item.actual_liters)} L
                            </span>
                          </>
                        )}
                      </p>
                      {item.admin_note && (
                        <p className="text-xs text-slate-600">
                          Catatan petugas: {item.admin_note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    {item.status === "approved" && item.total_amount !== null ? (
                      <>
                        <p className="text-base font-extrabold text-emerald-700">
                          +{formatRupiah(item.total_amount)}
                        </p>
                        <p className="text-xs text-slate-400">
                          @ {formatRupiah(item.price_per_liter ?? pricePerLiter)}/L
                        </p>
                      </>
                    ) : item.status === "pending" ? (
                      <p className="text-xs font-medium text-amber-700">
                        Menunggu timbang petugas
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-rose-600">
                        Setoran ditolak
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : withdrawals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
            Belum ada riwayat penarikan e-wallet.
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawals.map((wd) => (
              <div
                key={wd.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                      {wd.ewallet_type}
                    </span>
                    <StatusBadge status={wd.status} />
                    <span className="text-xs text-slate-400">
                      {formatDateTime(wd.created_at)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    Tujuan: {wd.ewallet_number}
                  </p>
                  {wd.admin_note && (
                    <p className="text-xs text-slate-600">
                      Catatan: {wd.admin_note}
                    </p>
                  )}
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-base font-extrabold text-slate-900">
                    {formatRupiah(wd.amount)}
                  </p>
                  {wd.status === "rejected" && (
                    <p className="text-xs text-emerald-700">
                      Saldo dikembalikan
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dialog Tarik ke E-Wallet */}
      {withdrawOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-emerald-700" />
                <h3 className="text-lg font-bold text-slate-900">
                  Tarik Saldo ke E-Wallet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWithdrawOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Saldo tersedia:{" "}
              <span className="font-bold">{formatRupiah(user.balance)}</span>
            </div>

            {withdrawError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {withdrawError}
              </div>
            )}

            <form onSubmit={handleSubmitWithdraw} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Pilih E-Wallet
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {EWALLET_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setEwalletType(opt)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        ewalletType === opt
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ewalletNumber"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Nomor HP / Akun {ewalletType}
                </label>
                <input
                  id="ewalletNumber"
                  type="tel"
                  required
                  value={ewalletNumber}
                  onChange={(e) => setEwalletNumber(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="withdrawAmount"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Nominal Penarikan (Rp)
                  </label>
                  {user.balance >= 1000 && (
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(String(user.balance))}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Tarik Semua
                    </button>
                  )}
                </div>
                <input
                  id="withdrawAmount"
                  type="number"
                  min={1000}
                  max={Math.max(1000, user.balance)}
                  step={500}
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Minimal Rp 1.000"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <p className="text-xs text-slate-500">
                Saldo langsung dikunci saat diajukan dan otomatis kembali jika
                ajuan ditolak petugas.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWithdrawOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingWithdraw || user.balance < 1000}
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {submittingWithdraw ? "Mengirim..." : "Ajukan Penarikan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Foto */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="relative max-w-xl overflow-hidden rounded-2xl bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewPhoto}
              alt="Foto lokasi diperbesar"
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function StatusBadge({
  status,
}: {
  status: "pending" | "approved" | "completed" | "rejected";
}) {
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        <Clock className="h-3 w-3" />
        Menunggu
      </span>
    );
  }
  if (status === "approved" || status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" />
        {status === "approved" ? "Disetujui" : "Selesai"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
      <XCircle className="h-3 w-3" />
      Ditolak
    </span>
  );
}
