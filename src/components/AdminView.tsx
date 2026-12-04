"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Droplets,
  Image as ImageIcon,
  MapPin,
  Phone,
  Save,
  Settings2,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { formatDateTime, formatLiters, formatRupiah } from "@/lib/format";
import { StatusBadge } from "./WargaView";
import type { PickupItem, WithdrawalItem } from "./types";

interface AdminViewProps {
  pricePerLiter: number;
  communityTotalLiters: number;
  approvedPickupsCount: number;
  pickups: PickupItem[];
  withdrawals: WithdrawalItem[];
  onRefresh: () => Promise<void>;
}

export function AdminView({
  pricePerLiter,
  communityTotalLiters,
  approvedPickupsCount,
  pickups,
  withdrawals,
  onRefresh,
}: AdminViewProps) {
  const [priceInput, setPriceInput] = useState(String(pricePerLiter));
  const [savingPrice, setSavingPrice] = useState(false);
  const [priceFeedback, setPriceFeedback] = useState<string | null>(null);

  const [actualInputs, setActualInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  useEffect(() => {
    setPriceInput(String(pricePerLiter));
  }, [pricePerLiter]);

  const pendingPickups = pickups.filter((p) => p.status === "pending");
  const historyPickups = pickups.filter((p) => p.status !== "pending");
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending");
  const historyWithdrawals = withdrawals.filter((w) => w.status !== "pending");

  async function handleSavePrice() {
    setPriceFeedback(null);
    setActionError(null);
    setSavingPrice(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pricePerLiter: Number(priceInput) }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan harga per liter.");
      }
      setPriceFeedback(
        `Kurs diperbarui menjadi ${formatRupiah(data.pricePerLiter)}/L`
      );
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal menyimpan harga per liter."
      );
    } finally {
      setSavingPrice(false);
    }
  }

  async function handleVerifyPickup(
    pickup: PickupItem,
    action: "approve" | "reject"
  ) {
    setActionError(null);
    setBusyId(pickup.id);
    try {
      const actualStr =
        actualInputs[pickup.id] ?? String(pickup.estimated_liters);
      const actualLiters = Number(actualStr);

      if (action === "approve" && (!Number.isFinite(actualLiters) || actualLiters <= 0)) {
        throw new Error("Isi liter aktual dengan angka lebih dari 0 terlebih dahulu.");
      }

      const res = await fetch(`/api/admin/pickups/${pickup.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          actualLiters: action === "approve" ? actualLiters : undefined,
          adminNote: noteInputs[pickup.id] || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memverifikasi setoran.");
      }
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memverifikasi setoran."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleProcessWithdrawal(
    wd: WithdrawalItem,
    action: "complete" | "reject"
  ) {
    setActionError(null);
    setBusyId(wd.id);
    try {
      const res = await fetch(`/api/admin/withdrawals/${wd.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses penarikan.");
      }
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memproses penarikan."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  return (
    <div className="space-y-6">
      {/* Pengaturan Kurs Ringkas + Metrik Dampak Lingkungan */}
      <section className="grid gap-4 md:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-800/15 bg-gradient-to-br from-emerald-900 to-teal-900 p-5 text-white shadow-sm md:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Dampak Pengelolaan Limbah (Faktual)
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight">
                {formatLiters(communityTotalLiters)} Liter
              </p>
              <p className="mt-1 text-xs text-emerald-100/80">
                Total minyak jelantah terkumpul dari{" "}
                <strong className="text-white">{approvedPickupsCount}</strong>{" "}
                setoran yang telah diverifikasi & disetujui.
              </p>
            </div>
            <div className="rounded-xl bg-white/15 p-2.5">
              <Droplets className="h-6 w-6 text-amber-300" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            <span className="rounded-lg bg-white/10 px-3 py-1.5">
              Antrean Setoran:{" "}
              <strong className="text-amber-300">{pendingPickups.length}</strong>
            </span>
            <span className="rounded-lg bg-white/10 px-3 py-1.5">
              Antrean Pencairan:{" "}
              <strong className="text-amber-300">
                {pendingWithdrawals.length}
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-emerald-700" />
            <h2 className="text-base font-bold text-slate-900">
              Pengaturan Harga Beli Jelantah
            </h2>
          </div>
          <p className="mb-3 text-xs text-slate-500">
            Nilai saldo setoran dihitung otomatis dari{" "}
            <code>liter aktual × harga/liter</code> saat Anda klik Setujui.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[180px]">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rp
              </span>
              <input
                type="number"
                min={500}
                max={100000}
                step={100}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-16 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                / liter
              </span>
            </div>
            <button
              type="button"
              disabled={savingPrice}
              onClick={handleSavePrice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {savingPrice ? "Menyimpan..." : "Simpan Kurs"}
            </button>
          </div>
          {priceFeedback && (
            <p className="mt-2.5 text-xs font-semibold text-emerald-700">
              {priceFeedback}
            </p>
          )}
        </div>
      </section>

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {/* Daftar Verifikasi Foto */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Verifikasi Foto & Timbang Setoran
            </h2>
            <p className="text-sm text-slate-500">
              Cek foto lokasi penjemputan, isi liter aktual hasil timbangan, lalu
              setujui untuk menambah saldo warga.
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {pendingPickups.length} Menunggu
          </span>
        </div>

        {pendingPickups.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
            Tidak ada antrean setoran yang menunggu verifikasi.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingPickups.map((item) => {
              const actualStr =
                actualInputs[item.id] ?? String(item.estimated_liters);
              const actualNum = Number(actualStr);
              const computedRupiah =
                Number.isFinite(actualNum) && actualNum > 0
                  ? Math.round(actualNum * pricePerLiter)
                  : 0;

              return (
                <div
                  key={item.id}
                  className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 md:grid-cols-12"
                >
                  <div className="md:col-span-4 lg:col-span-3">
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto(item.photo_data)}
                      className="group relative block w-full overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photo_data}
                        alt={`Foto lokasi ${item.user_name ?? "warga"}`}
                        className="h-44 w-full object-cover transition group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
                        <ImageIcon className="h-3 w-3" />
                        Perbesar
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-col justify-between gap-4 md:col-span-8 lg:col-span-9">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-bold text-slate-900">
                            {item.user_name}
                          </span>{" "}
                          <span className="text-xs text-slate-500">
                            ({item.user_email})
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {formatDateTime(item.created_at)}
                        </span>
                      </div>

                      <p className="flex items-start gap-1.5 text-sm text-slate-700">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{item.address_note}</span>
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-emerald-600" />
                          WA: <strong>{item.whatsapp}</strong>
                        </span>
                        <span>
                          Perkiraan warga:{" "}
                          <strong>{formatLiters(item.estimated_liters)} L</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-end">
                      <div className="w-full sm:w-36">
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Liter Aktual (L)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="1000"
                          value={actualStr}
                          onChange={(e) =>
                            setActualInputs((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                        />
                      </div>

                      <div className="flex-1">
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Catatan Opsional
                        </label>
                        <input
                          type="text"
                          value={noteInputs[item.id] ?? ""}
                          onChange={(e) =>
                            setNoteInputs((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Misal: Ditimbang bersih 2,3 L"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="mr-1 text-left sm:text-right">
                          <p className="text-[11px] text-slate-400">
                            Saldo ditambahkan
                          </p>
                          <p className="text-sm font-extrabold text-emerald-700">
                            {formatRupiah(computedRupiah)}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleVerifyPickup(item, "approve")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Setujui
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleVerifyPickup(item, "reject")}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Tolak
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {historyPickups.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Riwayat Verifikasi Terakhir
            </h3>
            <div className="space-y-2">
              {historyPickups.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={item.status} />
                    <span className="font-semibold text-slate-800">
                      {item.user_name}
                    </span>
                    <span className="text-slate-500">• {item.address_note}</span>
                  </div>
                  <div className="font-semibold text-slate-700">
                    {item.status === "approved" && item.actual_liters !== null
                      ? `${formatLiters(item.actual_liters)} L (${formatRupiah(
                          item.total_amount ?? 0
                        )})`
                      : formatDateTime(item.verified_at || item.created_at)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Daftar Tarik E-Wallet */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Daftar Ajuan Tarik E-Wallet
            </h2>
            <p className="text-sm text-slate-500">
              Transfer manual ke e-wallet warga lalu tandai selesai. Jika ditolak,
              saldo otomatis dikembalikan ke warga.
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {pendingWithdrawals.length} Menunggu
          </span>
        </div>

        {pendingWithdrawals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
            Tidak ada ajuan pencairan e-wallet yang menunggu.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingWithdrawals.map((wd) => (
              <div
                key={wd.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      <Wallet className="h-3 w-3" />
                      {wd.ewallet_type}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {wd.user_name}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDateTime(wd.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <span>
                      Nomor Tujuan: <strong>{wd.ewallet_number}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(wd.id, wd.ewallet_number)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === wd.id ? "Tersalin" : "Salin"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-lg font-extrabold text-slate-900">
                    {formatRupiah(wd.amount)}
                  </p>
                  <button
                    type="button"
                    disabled={busyId === wd.id}
                    onClick={() => handleProcessWithdrawal(wd, "complete")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Selesai Ditransfer
                  </button>
                  <button
                    type="button"
                    disabled={busyId === wd.id}
                    onClick={() => handleProcessWithdrawal(wd, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {historyWithdrawals.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Riwayat Pencairan Terakhir
            </h3>
            <div className="space-y-2">
              {historyWithdrawals.slice(0, 8).map((wd) => (
                <div
                  key={wd.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={wd.status} />
                    <span className="font-bold text-slate-800">
                      {wd.ewallet_type}
                    </span>
                    <span className="text-slate-600">{wd.user_name}</span>
                    <span className="text-slate-400">({wd.ewallet_number})</span>
                  </div>
                  <span className="font-bold text-slate-800">
                    {formatRupiah(wd.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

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
              alt="Foto lokasi penjemputan"
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
