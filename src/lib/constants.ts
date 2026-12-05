import type { EwalletType } from "@/components/types";

export const EWALLET_OPTIONS: EwalletType[] = ["DANA", "GoPay", "OVO", "ShopeePay"];

/** Nomor HP / WhatsApp / akun e-wallet: angka, spasi, +, - (8–20 karakter) */
export const PHONE_PATTERN = /^[0-9+\-\s]{8,20}$/;

export const MIN_WITHDRAWAL = 1000;

export const BRAND = {
  primary: "#047857",
  background: "#f6f8f5",
  accent: "#fbbf24",
  accentHover: "#fcd34d",
  accentActive: "#f59e0b",
  ink: "#0f172a",
} as const;
