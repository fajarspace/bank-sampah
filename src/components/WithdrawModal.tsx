"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Space,
  Typography,
} from "antd";
import { WalletOutlined } from "@ant-design/icons";
import { MIN_WITHDRAWAL, PHONE_PATTERN } from "@/lib/constants";
import {
  formatRupiah,
  rupiahInputFormatter,
  rupiahInputParser,
} from "@/lib/format";
import { EwalletPicker } from "./ui/EwalletPicker";
import type { EwalletType, UserProfile } from "./types";

const { Text } = Typography;

interface WithdrawFormValues {
  ewalletType: EwalletType;
  ewalletNumber: string;
  amount: number;
}

interface WithdrawModalProps {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}

export function WithdrawModal({
  open,
  user,
  onClose,
  onSubmitted,
}: WithdrawModalProps) {
  const [form] = Form.useForm<WithdrawFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canWithdraw = user.balance >= MIN_WITHDRAWAL;

  useEffect(() => {
    if (!open) return;
    setError(null);
    form.setFieldsValue({
      ewalletType: user.default_ewallet_type ?? "DANA",
      ewalletNumber: user.default_ewallet_number ?? user.phone ?? "",
      amount: undefined,
    });
  }, [open, user, form]);

  async function handleFinish(values: WithdrawFormValues) {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ewalletType: values.ewalletType,
          ewalletNumber: values.ewalletNumber,
          amount: Number(values.amount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengajukan penarikan.");
      }
      await onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengajukan penarikan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      forceRender
      title={
        <Space>
          <WalletOutlined className="text-emerald-700" />
          <span>Tarik Saldo ke E-Wallet</span>
        </Space>
      }
    >
      <Alert
        type="success"
        style={{ marginBottom: 16 }}
        title={
          <span>
            Saldo tersedia:{" "}
            <strong className="text-emerald-800">
              {formatRupiah(user.balance)}
            </strong>
          </span>
        }
        action={
          canWithdraw && (
            <Button
              size="small"
              type="link"
              onClick={() => form.setFieldValue("amount", user.balance)}
            >
              Tarik Semua
            </Button>
          )
        }
      />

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

      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          label="Pilih E-Wallet"
          name="ewalletType"
          rules={[{ required: true, message: "Pilih e-wallet tujuan" }]}
        >
          <EwalletPicker />
        </Form.Item>

        <Form.Item
          label="Nomor HP / Akun E-Wallet Tujuan"
          name="ewalletNumber"
          rules={[
            { required: true, message: "Nomor tujuan wajib diisi" },
            { pattern: PHONE_PATTERN, message: "Nomor tujuan tidak valid" },
          ]}
        >
          <Input placeholder="081234567890" inputMode="tel" />
        </Form.Item>

        <Form.Item
          label="Nominal Penarikan"
          name="amount"
          extra="Saldo langsung dikunci saat diajukan dan otomatis kembali jika ajuan ditolak petugas."
          rules={[
            { required: true, message: "Nominal penarikan wajib diisi" },
            {
              type: "number",
              min: MIN_WITHDRAWAL,
              message: `Minimal penarikan ${formatRupiah(MIN_WITHDRAWAL)}`,
            },
          ]}
        >
          <InputNumber<number>
            min={MIN_WITHDRAWAL}
            max={Math.max(MIN_WITHDRAWAL, user.balance)}
            step={500}
            formatter={rupiahInputFormatter}
            parser={rupiahInputParser}
            inputMode="numeric"
            prefix="Rp"
            style={{ width: "100%" }}
            placeholder={`Minimal ${formatRupiah(MIN_WITHDRAWAL)}`}
          />
        </Form.Item>

        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Batal</Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            disabled={!canWithdraw}
          >
            Ajukan Penarikan
          </Button>
        </div>
      </Form>
      {!canWithdraw && (
        <Text type="secondary" style={{ display: "block", fontSize: 12, marginTop: 12 }}>
          Saldo belum mencukupi batas minimal penarikan.
        </Text>
      )}
    </Modal>
  );
}
