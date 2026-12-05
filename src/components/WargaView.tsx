"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Image,
  Input,
  InputNumber,
  Row,
  Tabs,
  Tag,
  Typography,
  Upload,
} from "antd";
import {
  CameraOutlined,
  EditOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  SendOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { ChartColumn, Coins, Droplets, Users, Wallet } from "lucide-react";
import { compressPickupPhoto } from "@/lib/image-compress";
import { PHONE_PATTERN } from "@/lib/constants";
import { formatDateTime, formatLiters, formatRupiah } from "@/lib/format";
import { AccentButton } from "./ui/AccentButton";
import { MonthlyLitersChart } from "./ui/MonthlyLitersChart";
import { SectionCard } from "./ui/SectionCard";
import { StatCard } from "./ui/StatCard";
import { StatusTag } from "./ui/StatusTag";
import { WithdrawModal } from "./WithdrawModal";
import type { PickupItem, UserProfile, WargaStats, WithdrawalItem } from "./types";

const { Text } = Typography;

interface WargaViewProps {
  user: UserProfile;
  pricePerLiter: number;
  communityTotalLiters: number;
  stats: WargaStats;
  pickups: PickupItem[];
  withdrawals: WithdrawalItem[];
  onRefresh: () => Promise<void>;
  onOpenProfile: () => void;
}

interface PickupFormValues {
  addressNote: string;
  whatsapp: string;
  estimatedLiters: number;
}

export function WargaView({
  user,
  pricePerLiter,
  communityTotalLiters,
  stats,
  pickups,
  withdrawals,
  onRefresh,
  onOpenProfile,
}: WargaViewProps) {
  const { message } = App.useApp();
  const [pickupForm] = Form.useForm<PickupFormValues>();

  const [photoData, setPhotoData] = useState("");
  const [photoInfo, setPhotoInfo] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [submittingPickup, setSubmittingPickup] = useState(false);
  const [pickupError, setPickupError] = useState<string | null>(null);

  const [historyTab, setHistoryTab] = useState("setoran");
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const estimatedLiters = Form.useWatch("estimatedLiters", pickupForm);
  const estimatedRupiah =
    Number(estimatedLiters) > 0
      ? Math.round(Number(estimatedLiters) * pricePerLiter)
      : 0;

  // Isi otomatis alamat & WA dari profil bila field masih kosong
  useEffect(() => {
    if (!pickupForm.getFieldValue("addressNote") && user.address) {
      pickupForm.setFieldValue("addressNote", user.address);
    }
    if (!pickupForm.getFieldValue("whatsapp") && user.phone) {
      pickupForm.setFieldValue("whatsapp", user.phone);
    }
  }, [user.address, user.phone, pickupForm]);

  async function handleCompressFile(file: File) {
    setPickupError(null);
    setCompressing(true);
    try {
      const result = await compressPickupPhoto(file);
      setPhotoData(result.dataUrl);
      const kb = (result.sizeBytes / 1024).toFixed(1);
      setPhotoInfo(`${result.width}×${result.height}px • ${kb} KB (JPEG)`);
    } catch (err) {
      setPickupError(err instanceof Error ? err.message : "Gagal memproses foto.");
    } finally {
      setCompressing(false);
    }
  }

  async function handleSubmitPickup(values: PickupFormValues) {
    if (!photoData) {
      setPickupError("Foto lokasi / wadah jelantah wajib diunggah.");
      return;
    }
    setPickupError(null);
    setSubmittingPickup(true);
    try {
      const res = await fetch("/api/pickups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photoData,
          addressNote: values.addressNote,
          whatsapp: values.whatsapp,
          estimatedLiters: Number(values.estimatedLiters),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim setoran.");
      }
      setPhotoData("");
      setPhotoInfo("");
      pickupForm.setFieldsValue({
        addressNote: user.address ?? "",
        whatsapp: user.phone ?? "",
        estimatedLiters: undefined,
      });
      message.success(
        "Ajuan setoran terkirim! Petugas akan mengecek foto dan menjemput jelantah Anda."
      );
      await onRefresh();
    } catch (err) {
      setPickupError(err instanceof Error ? err.message : "Gagal mengirim setoran.");
    } finally {
      setSubmittingPickup(false);
    }
  }

  async function handleWithdrawSubmitted() {
    setWithdrawOpen(false);
    setHistoryTab("penarikan");
    message.success("Ajuan penarikan e-wallet berhasil dikirim.");
    await onRefresh();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Ringkasan Saldo */}
      <section className="bg-brand-gradient flex flex-col gap-4 rounded-2xl p-5 text-white shadow-[0_10px_25px_-10px_rgba(4,120,87,0.45)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-emerald-200">
            Saldo Digital Anda
          </p>
          <p className="m-0 mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {formatRupiah(user.balance)}
          </p>
          <p className="m-0 mt-1 text-xs text-emerald-50/85">
            Kurs aktif: <strong>{formatRupiah(pricePerLiter)} / liter</strong>
          </p>
        </div>
        <AccentButton
          icon={<WalletOutlined />}
          onClick={() => setWithdrawOpen(true)}
          className="w-full sm:w-auto"
        >
          Tarik E-Wallet
        </AccentButton>
      </section>

      {/* Statistik */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Jelantah Disetor"
          icon={<Droplets className="h-4 w-4" />}
          value={`${formatLiters(user.total_liters)} L`}
          hint={
            stats.pendingCount > 0
              ? `${stats.approvedCount} disetujui · ${stats.pendingCount} menunggu`
              : `${stats.approvedCount} setoran disetujui`
          }
        />
        <StatCard
          label="Total Pendapatan"
          icon={<Coins className="h-4 w-4" />}
          value={formatRupiah(stats.totalEarned)}
          hint="Akumulasi saldo dari setoran"
        />
        <StatCard
          label="Sudah Dicairkan"
          tone="sky"
          icon={<Wallet className="h-4 w-4" />}
          value={formatRupiah(stats.totalWithdrawn)}
          hint={
            stats.pendingWithdrawal > 0
              ? `${formatRupiah(stats.pendingWithdrawal)} sedang diproses`
              : "Ditransfer ke e-wallet Anda"
          }
        />
        <StatCard
          label="Total Komunitas"
          tone="slate"
          icon={<Users className="h-4 w-4" />}
          value={`${formatLiters(communityTotalLiters)} L`}
          hint="Terkumpul dari seluruh warga"
        />
      </div>

      {/* Form Setor */}
      <SectionCard
        title="Setor Minyak Jelantah"
        description="Alamat & nomor WhatsApp otomatis terisi dari profil Anda."
        extra={
          <Button icon={<EditOutlined />} size="small" onClick={onOpenProfile}>
            Ubah Profil
          </Button>
        }
      >
        {pickupError && (
          <Alert
            type="error"
            showIcon
            title={pickupError}
            style={{ marginBottom: 16 }}
            closable
            onClose={() => setPickupError(null)}
          />
        )}

        <Form
          form={pickupForm}
          layout="vertical"
          onFinish={handleSubmitPickup}
          initialValues={{
            addressNote: user.address ?? "",
            whatsapp: user.phone ?? "",
          }}
        >
          <Row gutter={20}>
            <Col xs={24} md={10}>
              <Form.Item label="Foto Lokasi / Wadah Jelantah" required>
                <Upload.Dragger
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    void handleCompressFile(file);
                    return false;
                  }}
                  style={{ background: "#f8fafc", borderRadius: 12 }}
                >
                  {photoData ? (
                    <div className="flex flex-col gap-2 px-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoData}
                        alt="Pratinjau foto lokasi"
                        className="max-h-48 w-full rounded-lg object-cover"
                      />
                      <Text type="success" style={{ fontSize: 12 }}>
                        {photoInfo} • Klik untuk ganti foto
                      </Text>
                    </div>
                  ) : (
                    <div className="px-2 py-5">
                      <CameraOutlined style={{ fontSize: 32, color: "#047857" }} />
                      <p className="mb-1 mt-2 text-sm font-semibold text-slate-700">
                        {compressing ? "Mengompresi foto..." : "Ambil / Pilih Foto Lokasi"}
                      </p>
                      <p className="m-0 text-xs text-slate-500">
                        Otomatis dikompresi maks. 600px (~40–80 KB)
                      </p>
                    </div>
                  )}
                </Upload.Dragger>
              </Form.Item>
            </Col>

            <Col xs={24} md={14}>
              <Form.Item
                label="Patokan Alamat Penjemputan"
                name="addressNote"
                rules={[
                  { required: true, message: "Patokan alamat wajib diisi" },
                  { min: 5, message: "Minimal 5 karakter" },
                ]}
              >
                <Input.TextArea
                  autoSize={{ minRows: 2, maxRows: 4 }}
                  placeholder="Contoh: Jl. Melati No. 12 RT 03/05, pagar hijau depan pos ronda"
                />
              </Form.Item>

              <Row gutter={12}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Nomor WhatsApp"
                    name="whatsapp"
                    rules={[
                      { required: true, message: "Nomor WhatsApp wajib diisi" },
                      { pattern: PHONE_PATTERN, message: "Nomor WhatsApp tidak valid" },
                    ]}
                  >
                    <Input
                      prefix={<PhoneOutlined className="text-emerald-700" />}
                      placeholder="081234567890"
                      inputMode="tel"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Perkiraan Volume (Liter)"
                    name="estimatedLiters"
                    rules={[{ required: true, message: "Perkiraan liter wajib diisi" }]}
                  >
                    <InputNumber<number>
                      min={0.1}
                      max={500}
                      step={0.5}
                      suffix="L"
                      inputMode="decimal"
                      style={{ width: "100%" }}
                      placeholder="Contoh: 2.5"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="m-0 text-xs text-slate-500">Estimasi saldo</p>
                  <p className="m-0 text-lg font-extrabold text-emerald-700">
                    {formatRupiah(estimatedRupiah)}
                  </p>
                </div>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  icon={<SendOutlined />}
                  loading={submittingPickup}
                  disabled={compressing || !photoData}
                >
                  Kirim Ajuan Setoran
                </Button>
              </div>
            </Col>
          </Row>
        </Form>
      </SectionCard>

      {/* Grafik */}
      <SectionCard
        icon={<ChartColumn className="h-4 w-4" />}
        title="Setoran Saya per Bulan"
        description="Volume aktual setoran Anda yang disetujui petugas (liter)."
      >
        <MonthlyLitersChart data={stats.monthly} />
      </SectionCard>

      {/* Riwayat */}
      <Card styles={{ body: { paddingTop: 8 } }}>
        <Tabs
          activeKey={historyTab}
          onChange={setHistoryTab}
          items={[
            {
              key: "setoran",
              label: `Riwayat Setoran (${pickups.length})`,
              children:
                pickups.length === 0 ? (
                  <Empty description="Belum ada riwayat setoran minyak jelantah." />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {pickups.map((item) => (
                      <PickupHistoryRow
                        key={item.id}
                        item={item}
                        fallbackPrice={pricePerLiter}
                      />
                    ))}
                  </div>
                ),
            },
            {
              key: "penarikan",
              label: `Riwayat Penarikan (${withdrawals.length})`,
              children:
                withdrawals.length === 0 ? (
                  <Empty description="Belum ada riwayat penarikan e-wallet." />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {withdrawals.map((wd) => (
                      <WithdrawalHistoryRow key={wd.id} wd={wd} />
                    ))}
                  </div>
                ),
            },
          ]}
        />
      </Card>

      <WithdrawModal
        open={withdrawOpen}
        user={user}
        onClose={() => setWithdrawOpen(false)}
        onSubmitted={handleWithdrawSubmitted}
      />
    </div>
  );
}

function PickupHistoryRow({
  item,
  fallbackPrice,
}: {
  item: PickupItem;
  fallbackPrice: number;
}) {
  const approved = item.status === "approved" && item.total_amount !== null;

  return (
    <div className="flex gap-3 py-4 first:pt-1 last:pb-1">
      <Image
        src={item.photo_data}
        alt="Foto lokasi"
        width={56}
        height={56}
        styles={{
          root: { flexShrink: 0 },
          image: {
            objectFit: "cover",
            borderRadius: 10,
            border: "1px solid #e2e8f0",
          },
        }}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusTag status={item.status} />
            <span className="text-xs text-slate-500">
              {formatDateTime(item.created_at)}
            </span>
          </div>
          {approved && (
            <span className="text-base font-extrabold text-emerald-700">
              +{formatRupiah(item.total_amount ?? 0)}
            </span>
          )}
        </div>

        <p className="mb-0 mt-1.5 text-sm font-semibold leading-snug text-slate-800">
          <EnvironmentOutlined className="mr-1 text-emerald-700" />
          {item.address_note}
        </p>
        <p className="mb-0 mt-0.5 text-xs text-slate-500">
          Perkiraan {formatLiters(item.estimated_liters)} L
          {item.actual_liters !== null && (
            <span className="font-semibold text-emerald-700">
              {" "}
              • Aktual {formatLiters(item.actual_liters)} L
            </span>
          )}
          {approved && (
            <> • @ {formatRupiah(item.price_per_liter ?? fallbackPrice)}/L</>
          )}
        </p>
        {item.admin_note && (
          <p className="mb-0 mt-1 text-xs text-slate-600">
            Catatan petugas: {item.admin_note}
          </p>
        )}
      </div>
    </div>
  );
}

function WithdrawalHistoryRow({ wd }: { wd: WithdrawalItem }) {
  return (
    <div className="flex flex-col gap-1.5 py-4 first:pt-1 last:pb-1">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Tag color="blue" style={{ margin: 0, fontWeight: 700 }}>
            {wd.ewallet_type}
          </Tag>
          <StatusTag status={wd.status} />
          <span className="text-xs text-slate-500">
            {formatDateTime(wd.created_at)}
          </span>
        </div>
        <span className="text-base font-extrabold text-slate-900">
          {formatRupiah(wd.amount)}
        </span>
      </div>
      <p className="m-0 text-sm font-semibold text-slate-800">
        Tujuan: {wd.ewallet_number}
      </p>
      {wd.status === "rejected" && (
        <p className="m-0 text-xs font-medium text-emerald-700">
          Saldo telah dikembalikan
        </p>
      )}
      {wd.admin_note && (
        <p className="m-0 text-xs text-slate-500">Catatan: {wd.admin_note}</p>
      )}
    </div>
  );
}
