"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  App,
  Button,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  MailOutlined,
  PhoneOutlined,
  SaveOutlined,
  UserOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { PHONE_PATTERN } from "@/lib/constants";
import type { EwalletType, UserProfile } from "./types";
import { EwalletPicker } from "./ui/EwalletPicker";
import { UserAvatar } from "./UserAvatar";

const { Text, Title } = Typography;

interface ProfileModalProps {
  open: boolean;
  user: UserProfile;
  isOnboarding: boolean;
  onSaved: (updatedUser: UserProfile) => void;
  onClose?: () => void;
}

interface ProfileFormValues {
  name: string;
  phone: string;
  address: string;
  defaultEwalletType?: EwalletType;
  defaultEwalletNumber?: string;
}

export function ProfileModal({
  open,
  user,
  isOnboarding,
  onSaved,
  onClose,
}: ProfileModalProps) {
  const [form] = Form.useForm<ProfileFormValues>();
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    form.setFieldsValue({
      name: user.name,
      phone: user.phone ?? "",
      address: user.address ?? "",
      defaultEwalletType: user.default_ewallet_type ?? "DANA",
      defaultEwalletNumber: user.default_ewallet_number ?? "",
    });
  }, [open, user, form]);

  async function handleFinish(values: ProfileFormValues) {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          phone: values.phone,
          address: values.address,
          defaultEwalletType: values.defaultEwalletType || null,
          defaultEwalletNumber: values.defaultEwalletNumber || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan profil.");
      }
      message.success("Profil berhasil disimpan.");
      onSaved(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onCancel={isOnboarding ? undefined : onClose}
      closable={!isOnboarding}
      mask={{ closable: !isOnboarding }}
      keyboard={!isOnboarding}
      footer={null}
      width={600}
      centered
      destroyOnHidden
      styles={{
        container: { padding: 0, overflow: "hidden" },
        body: { padding: 0 },
        close: { color: "#ffffff" },
      }}
    >
      {/* Header Profil */}
      <div className="bg-brand-gradient px-5 py-5 text-white sm:px-6">
        <div className="flex items-center gap-3.5 pr-6">
          <UserAvatar name={user.name} avatarUrl={user.avatar_url} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Title level={5} style={{ margin: 0, color: "#ffffff" }}>
                {isOnboarding ? "Lengkapi Profil Anda" : "Pengaturan Profil"}
              </Title>
              <Tag
                color={user.role === "admin" ? "gold" : "green"}
                style={{ margin: 0, borderRadius: 999 }}
              >
                {user.role === "admin" ? "Admin / Petugas" : "Warga"}
              </Tag>
            </div>
            <Text
              ellipsis
              style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, display: "block" }}
            >
              <MailOutlined className="mr-1.5" />
              {user.email}
            </Text>
          </div>
        </div>
      </div>

      {/* Form Ant Design */}
      <div className="p-5 sm:p-6">
        {isOnboarding && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            title="Lengkapi data penjemputan terlebih dahulu"
            description="Isi Nomor HP / WhatsApp dan Alamat Penjemputan agar otomatis terisi saat setor jelantah maupun penarikan e-wallet."
          />
        )}

        {error && (
          <Alert
            type="error"
            showIcon
            title={error}
            style={{ marginBottom: 16 }}
            closable
            onClose={() => setError(null)}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark="optional"
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Nama Lengkap"
                name="name"
                rules={[
                  { required: true, message: "Nama lengkap wajib diisi" },
                  { min: 2, message: "Minimal 2 karakter" },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-emerald-700" />}
                  placeholder="Nama lengkap Anda"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Nomor HP / WhatsApp"
                name="phone"
                rules={[
                  { required: true, message: "Nomor HP / WhatsApp wajib diisi" },
                  { pattern: PHONE_PATTERN, message: "Masukkan nomor HP yang valid" },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined className="text-emerald-700" />}
                  placeholder="081234567890"
                  inputMode="tel"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Alamat Lengkap / Patokan Penjemputan"
            name="address"
            rules={[
              { required: true, message: "Alamat penjemputan wajib diisi" },
              { min: 5, message: "Minimal 5 karakter" },
            ]}
          >
            <Input.TextArea
              autoSize={{ minRows: 2, maxRows: 4 }}
              placeholder="Contoh: Jl. Melati No. 12 RT 03/05, pagar hijau depan pos ronda"
            />
          </Form.Item>

          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Space size={6}>
                <WalletOutlined className="text-emerald-700" />
                <Text strong style={{ fontSize: 13 }}>
                  E-Wallet Utama (Opsional)
                </Text>
              </Space>
              <Button
                type="link"
                size="small"
                style={{ padding: 0, height: "auto" }}
                onClick={() => {
                  const currentPhone = form.getFieldValue("phone");
                  if (currentPhone) {
                    form.setFieldValue("defaultEwalletNumber", currentPhone);
                  }
                }}
              >
                Samakan dengan No. HP
              </Button>
            </div>

            <Form.Item name="defaultEwalletType" style={{ marginBottom: 12 }}>
              <EwalletPicker />
            </Form.Item>

            <Form.Item
              label="Nomor HP / Akun E-Wallet"
              name="defaultEwalletNumber"
              style={{ marginBottom: 0 }}
            >
              <Input
                prefix={<WalletOutlined className="text-slate-400" />}
                placeholder="081234567890"
                inputMode="tel"
              />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-2.5">
            {!isOnboarding && onClose && (
              <Button onClick={onClose}>Batal</Button>
            )}
            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
              icon={<SaveOutlined />}
            >
              {isOnboarding
                ? "Simpan Profil & Lanjutkan"
                : "Simpan Perubahan"}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
}
