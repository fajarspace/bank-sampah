"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  App,
  Button,
  Divider,
  Empty,
  Image,
  Input,
  InputNumber,
  Popconfirm,
  Tag,
  Typography,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  CopyOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  SaveOutlined,
  SettingOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { ChartColumn, ClipboardList, Coins, Droplets, Users } from "lucide-react";
import {
  formatDateTime,
  formatLiters,
  formatRupiah,
  rupiahInputFormatter,
  rupiahInputParser,
} from "@/lib/format";
import { MonthlyLitersChart } from "./ui/MonthlyLitersChart";
import { SectionCard } from "./ui/SectionCard";
import { StatCard } from "./ui/StatCard";
import { StatusTag } from "./ui/StatusTag";
import type { AdminStats, PickupItem, WithdrawalItem } from "./types";

const { Text } = Typography;

const HISTORY_LIMIT = 8;

interface AdminViewProps {
  pricePerLiter: number;
  stats: AdminStats;
  pickups: PickupItem[];
  withdrawals: WithdrawalItem[];
  onRefresh: () => Promise<void>;
}

export function AdminView({
  pricePerLiter,
  stats,
  pickups,
  withdrawals,
  onRefresh,
}: AdminViewProps) {
  const { message } = App.useApp();
  const [priceInput, setPriceInput] = useState<number>(pricePerLiter);
  const [savingPrice, setSavingPrice] = useState(false);

  const [actualInputs, setActualInputs] = useState<Record<string, number>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setPriceInput(pricePerLiter);
  }, [pricePerLiter]);

  const pendingPickups = pickups.filter((p) => p.status === "pending");
  const historyPickups = pickups.filter((p) => p.status !== "pending");
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending");
  const historyWithdrawals = withdrawals.filter((w) => w.status !== "pending");
  const queueCount = stats.pendingPickups + stats.pendingWithdrawals;

  async function handleSavePrice() {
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
      message.success(`Kurs diperbarui menjadi ${formatRupiah(data.pricePerLiter)}/L`);
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal menyimpan harga per liter."
      );
    } finally {
      setSavingPrice(false);
    }
  }

  async function handleVerifyPickup(pickup: PickupItem, action: "approve" | "reject") {
    setActionError(null);
    setBusyId(pickup.id);
    try {
      const actualLiters = actualInputs[pickup.id] ?? pickup.estimated_liters;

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
      message.success(
        action === "approve"
          ? "Setoran disetujui dan saldo warga bertambah."
          : "Setoran ditolak."
      );
      await onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Gagal memverifikasi setoran.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleProcessWithdrawal(wd: WithdrawalItem, action: "complete" | "reject") {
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
      message.success(
        action === "complete"
          ? "Penarikan ditandai selesai ditransfer."
          : "Penarikan ditolak & saldo warga dikembalikan."
      );
      await onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Gagal memproses penarikan.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      message.success("Nomor tujuan disalin.");
    } catch {
      // Abaikan
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Ringkasan angka */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Jelantah Terkumpul"
          icon={<Droplets className="h-4 w-4" />}
          value={`${formatLiters(stats.totalLiters)} L`}
          hint={`dari ${stats.approvedCount} setoran disetujui`}
        />
        <StatCard
          label="Saldo Dibagikan"
          icon={<Coins className="h-4 w-4" />}
          value={formatRupiah(stats.totalEarned)}
          hint={`${formatRupiah(stats.totalWithdrawn)} sudah dicairkan`}
        />
        <StatCard
          label="Warga Terdaftar"
          tone="sky"
          icon={<Users className="h-4 w-4" />}
          value={stats.wargaCount}
          hint={`${stats.activeWarga} warga aktif menyetor`}
        />
        <StatCard
          label="Perlu Diproses"
          tone={queueCount > 0 ? "amber" : "slate"}
          icon={<ClipboardList className="h-4 w-4" />}
          value={queueCount}
          hint={`${stats.pendingPickups} setoran · ${stats.pendingWithdrawals} pencairan`}
        />
      </div>

      {/* Grafik & Pengaturan Harga */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SectionCard
          className="h-full lg:col-span-2"
          icon={<ChartColumn className="h-4 w-4" />}
          title="Jelantah Masuk per Bulan"
          description="Volume aktual setoran yang disetujui petugas (liter)."
        >
          <MonthlyLitersChart data={stats.monthly} />
        </SectionCard>

        <SectionCard
          className="h-full"
          icon={<SettingOutlined />}
          title="Pengaturan Harga Beli Jelantah"
          description={
            <>
              Saldo setoran dihitung otomatis dari{" "}
              <strong>liter aktual × harga/liter</strong> saat setoran disetujui.
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <InputNumber<number>
              min={500}
              max={100000}
              step={100}
              value={priceInput}
              onChange={(v) => setPriceInput(Number(v || 0))}
              formatter={rupiahInputFormatter}
              parser={rupiahInputParser}
              inputMode="numeric"
              prefix="Rp"
              suffix="/ liter"
              size="large"
              style={{ width: "100%" }}
            />
            <Button
              type="primary"
              block
              icon={<SaveOutlined />}
              loading={savingPrice}
              disabled={priceInput === pricePerLiter}
              onClick={handleSavePrice}
            >
              Simpan Kurs
            </Button>
            <p className="m-0 text-xs text-slate-500">
              Kurs aktif saat ini:{" "}
              <strong className="text-slate-700">
                {formatRupiah(pricePerLiter)} / liter
              </strong>
            </p>
          </div>
        </SectionCard>
      </div>

      {actionError && (
        <Alert
          type="error"
          showIcon
          title={actionError}
          closable
          onClose={() => setActionError(null)}
        />
      )}

      {/* Verifikasi Setoran */}
      <SectionCard
        icon={<SafetyCertificateOutlined />}
        title="Verifikasi Foto & Timbang Setoran"
        description="Cek foto lokasi, isi liter aktual hasil timbangan, lalu klik Setujui untuk menambah saldo warga."
        extra={
          <Tag color="gold" style={{ margin: 0 }}>
            {pendingPickups.length} Menunggu
          </Tag>
        }
      >
        {pendingPickups.length === 0 ? (
          <Empty description="Tidak ada antrean setoran yang menunggu verifikasi." />
        ) : (
          <div className="flex flex-col gap-4">
            {pendingPickups.map((item) => {
              const actualNum = actualInputs[item.id] ?? item.estimated_liters;
              const computedRupiah =
                Number.isFinite(actualNum) && actualNum > 0
                  ? Math.round(actualNum * pricePerLiter)
                  : 0;

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[176px_1fr] sm:p-4"
                >
                  <Image
                    src={item.photo_data}
                    alt={`Foto ${item.user_name ?? "warga"}`}
                    styles={{
                      root: { display: "block", width: "100%" },
                      image: {
                        width: "100%",
                        height: 168,
                        objectFit: "cover",
                        borderRadius: 10,
                        border: "1px solid #cbd5e1",
                      },
                    }}
                  />

                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                      <div className="min-w-0">
                        <p className="m-0 truncate text-sm font-semibold text-slate-900">
                          {item.user_name}
                        </p>
                        <p className="m-0 truncate text-xs text-slate-500">
                          {item.user_email}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-slate-500">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>

                    <p className="m-0 text-sm text-slate-700">
                      <EnvironmentOutlined className="mr-1.5 text-emerald-700" />
                      {item.address_note}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        <PhoneOutlined className="mr-1 text-emerald-700" />
                        WA: <strong>{item.whatsapp}</strong>
                      </span>
                      <span>
                        Perkiraan warga:{" "}
                        <strong>{formatLiters(item.estimated_liters)} L</strong>
                      </span>
                    </div>

                    <div className="mt-1 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[150px_1fr]">
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-slate-700">
                            Liter Aktual
                          </span>
                          <InputNumber<number>
                            min={0.1}
                            max={1000}
                            step={0.1}
                            value={actualNum}
                            onChange={(val) =>
                              setActualInputs((prev) => ({
                                ...prev,
                                [item.id]: Number(val || 0),
                              }))
                            }
                            suffix="L"
                            inputMode="decimal"
                            style={{ width: "100%" }}
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-slate-700">
                            Catatan Opsional
                          </span>
                          <Input
                            value={noteInputs[item.id] ?? ""}
                            onChange={(e) =>
                              setNoteInputs((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            placeholder="Ditimbang bersih..."
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <div>
                          <p className="m-0 text-[11px] text-slate-500">Saldo masuk</p>
                          <p className="m-0 text-base font-extrabold text-emerald-700">
                            {formatRupiah(computedRupiah)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Popconfirm
                            title="Tolak setoran ini?"
                            okText="Ya, Tolak"
                            cancelText="Batal"
                            onConfirm={() => handleVerifyPickup(item, "reject")}
                          >
                            <Button
                              danger
                              icon={<CloseOutlined />}
                              disabled={busyId === item.id}
                            >
                              Tolak
                            </Button>
                          </Popconfirm>
                          <Button
                            type="primary"
                            icon={<CheckOutlined />}
                            loading={busyId === item.id}
                            onClick={() => handleVerifyPickup(item, "approve")}
                          >
                            Setujui
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {historyPickups.length > 0 && (
          <>
            <Divider titlePlacement="left" plain style={{ fontSize: 12 }}>
              Riwayat Verifikasi Terakhir
            </Divider>
            <div className="divide-y divide-slate-100">
              {historyPickups.slice(0, HISTORY_LIMIT).map((item) => (
                <HistoryRow
                  key={item.id}
                  tags={<StatusTag status={item.status} />}
                  name={item.user_name}
                  detail={item.address_note}
                  value={
                    item.status === "approved" && item.actual_liters !== null
                      ? `${formatLiters(item.actual_liters)} L • ${formatRupiah(
                          item.total_amount ?? 0
                        )}`
                      : formatDateTime(item.verified_at || item.created_at)
                  }
                />
              ))}
            </div>
          </>
        )}
      </SectionCard>

      {/* Pencairan E-Wallet */}
      <SectionCard
        icon={<WalletOutlined />}
        title="Daftar Ajuan Tarik E-Wallet"
        description="Transfer manual ke e-wallet warga lalu tandai selesai. Jika ditolak, saldo otomatis dikembalikan."
        extra={
          <Tag color="gold" style={{ margin: 0 }}>
            {pendingWithdrawals.length} Menunggu
          </Tag>
        }
      >
        {pendingWithdrawals.length === 0 ? (
          <Empty description="Tidak ada ajuan pencairan e-wallet yang menunggu." />
        ) : (
          <div className="flex flex-col gap-3">
            {pendingWithdrawals.map((wd) => (
              <div
                key={wd.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag icon={<WalletOutlined />} color="green" style={{ margin: 0 }}>
                      {wd.ewallet_type}
                    </Tag>
                    <span className="text-sm font-semibold text-slate-900">
                      {wd.user_name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDateTime(wd.created_at)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
                    <span>
                      Nomor Tujuan: <strong>{wd.ewallet_number}</strong>
                    </span>
                    <Button
                      size="small"
                      icon={<CopyOutlined />}
                      onClick={() => handleCopy(wd.ewallet_number)}
                    >
                      Salin
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 md:justify-end md:border-0 md:pt-0">
                  <Text strong style={{ fontSize: 18 }}>
                    {formatRupiah(wd.amount)}
                  </Text>
                  <div className="flex gap-2">
                    <Popconfirm
                      title="Tolak penarikan dan kembalikan saldo?"
                      okText="Ya, Tolak"
                      cancelText="Batal"
                      onConfirm={() => handleProcessWithdrawal(wd, "reject")}
                    >
                      <Button danger icon={<CloseOutlined />} disabled={busyId === wd.id}>
                        Tolak
                      </Button>
                    </Popconfirm>
                    <Button
                      type="primary"
                      icon={<CheckOutlined />}
                      loading={busyId === wd.id}
                      onClick={() => handleProcessWithdrawal(wd, "complete")}
                    >
                      Selesai Ditransfer
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {historyWithdrawals.length > 0 && (
          <>
            <Divider titlePlacement="left" plain style={{ fontSize: 12 }}>
              Riwayat Pencairan Terakhir
            </Divider>
            <div className="divide-y divide-slate-100">
              {historyWithdrawals.slice(0, HISTORY_LIMIT).map((wd) => (
                <HistoryRow
                  key={wd.id}
                  tags={
                    <>
                      <StatusTag status={wd.status} />
                      <Tag color="blue" style={{ margin: 0 }}>
                        {wd.ewallet_type}
                      </Tag>
                    </>
                  }
                  name={wd.user_name}
                  detail={wd.ewallet_number}
                  value={formatRupiah(wd.amount)}
                />
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}

function HistoryRow({
  tags,
  name,
  detail,
  value,
}: {
  tags: React.ReactNode;
  name?: string;
  detail: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {tags}
        <span className="text-xs font-semibold text-slate-800">{name}</span>
        <span className="min-w-0 truncate text-xs text-slate-500">• {detail}</span>
      </div>
      <span className="shrink-0 text-xs font-bold text-slate-900">{value}</span>
    </div>
  );
}
