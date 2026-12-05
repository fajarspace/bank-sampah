export type EwalletType = "DANA" | "GoPay" | "OVO" | "ShopeePay";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  phone: string | null;
  address: string | null;
  default_ewallet_type: EwalletType | null;
  default_ewallet_number: string | null;
  role: "warga" | "admin";
  balance: number;
  total_liters: number;
}

export interface PickupItem {
  id: string;
  user_id?: string;
  user_name?: string;
  user_email?: string;
  photo_data: string;
  address_note: string;
  whatsapp: string;
  estimated_liters: number;
  actual_liters: number | null;
  price_per_liter: number | null;
  total_amount: number | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
  verified_at: string | null;
}

export interface WithdrawalItem {
  id: string;
  user_id?: string;
  user_name?: string;
  user_email?: string;
  ewallet_type: EwalletType;
  ewallet_number: string;
  amount: number;
  status: "pending" | "completed" | "rejected";
  admin_note: string | null;
  created_at: string;
  processed_at: string | null;
}

/** Rekap setoran disetujui per bulan; `month` berformat "YYYY-MM" (WIB). */
export interface MonthlyStat {
  month: string;
  liters: number;
  amount: number;
  count: number;
}

export interface AdminStats {
  totalLiters: number;
  /** Total saldo yang sudah dikreditkan ke warga dari setoran disetujui */
  totalEarned: number;
  approvedCount: number;
  pendingPickups: number;
  /** Total penarikan yang sudah ditransfer */
  totalWithdrawn: number;
  pendingWithdrawals: number;
  wargaCount: number;
  activeWarga: number;
  monthly: MonthlyStat[];
}

export interface WargaStats {
  totalEarned: number;
  approvedCount: number;
  pendingCount: number;
  totalWithdrawn: number;
  /** Nominal penarikan yang masih menunggu diproses petugas */
  pendingWithdrawal: number;
  monthly: MonthlyStat[];
}
