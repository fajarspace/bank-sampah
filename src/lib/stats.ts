import type { Client } from "@libsql/client";
import type { AdminStats, MonthlyStat, WargaStats } from "@/components/types";

/** Posko beroperasi di WIB, jadi pengelompokan bulan memakai UTC+7. */
const WIB_OFFSET_HOURS = 7;
const MONTHS_SHOWN = 6;

/** Kunci "YYYY-MM" untuk `count` bulan terakhir (WIB), terlama → terbaru. */
function recentMonthKeys(count: number, now = new Date()): string[] {
  const local = new Date(now.getTime() + WIB_OFFSET_HOURS * 3_600_000);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(year, month - (count - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

/** Setoran disetujui per bulan; bulan tanpa setoran tetap muncul bernilai 0. */
async function getMonthlyApproved(db: Client, userId?: string): Promise<MonthlyStat[]> {
  const months = recentMonthKeys(MONTHS_SHOWN);
  const monthExpr = `strftime('%Y-%m', COALESCE(verified_at, created_at), '+${WIB_OFFSET_HOURS} hours')`;

  const res = await db.execute({
    sql: `SELECT ${monthExpr} AS month,
                 COALESCE(SUM(actual_liters), 0) AS liters,
                 COALESCE(SUM(total_amount), 0) AS amount,
                 COUNT(*) AS count
          FROM pickups
          WHERE status = 'approved'
            AND ${monthExpr} >= :fromMonth
            ${userId ? "AND user_id = :userId" : ""}
          GROUP BY month`,
    args: userId ? { fromMonth: months[0], userId } : { fromMonth: months[0] },
  });

  const byMonth = new Map(res.rows.map((r) => [String(r.month), r]));
  return months.map((month) => {
    const row = byMonth.get(month);
    return {
      month,
      liters: Number(row?.liters ?? 0),
      amount: Number(row?.amount ?? 0),
      count: Number(row?.count ?? 0),
    };
  });
}

export async function getAdminStats(db: Client): Promise<AdminStats> {
  const [totalsRes, monthly] = await Promise.all([
    db.execute(
      `SELECT
         (SELECT COALESCE(SUM(actual_liters), 0) FROM pickups WHERE status = 'approved') AS total_liters,
         (SELECT COALESCE(SUM(total_amount), 0) FROM pickups WHERE status = 'approved') AS total_earned,
         (SELECT COUNT(*) FROM pickups WHERE status = 'approved') AS approved_count,
         (SELECT COUNT(*) FROM pickups WHERE status = 'pending') AS pending_pickups,
         (SELECT COALESCE(SUM(amount), 0) FROM withdrawals WHERE status = 'completed') AS total_withdrawn,
         (SELECT COUNT(*) FROM withdrawals WHERE status = 'pending') AS pending_withdrawals,
         (SELECT COUNT(*) FROM users WHERE role = 'warga') AS warga_count,
         (SELECT COUNT(DISTINCT user_id) FROM pickups WHERE status = 'approved') AS active_warga`
    ),
    getMonthlyApproved(db),
  ]);

  const t = totalsRes.rows[0];
  return {
    totalLiters: Number(t?.total_liters ?? 0),
    totalEarned: Number(t?.total_earned ?? 0),
    approvedCount: Number(t?.approved_count ?? 0),
    pendingPickups: Number(t?.pending_pickups ?? 0),
    totalWithdrawn: Number(t?.total_withdrawn ?? 0),
    pendingWithdrawals: Number(t?.pending_withdrawals ?? 0),
    wargaCount: Number(t?.warga_count ?? 0),
    activeWarga: Number(t?.active_warga ?? 0),
    monthly,
  };
}

export async function getWargaStats(db: Client, userId: string): Promise<WargaStats> {
  const [totalsRes, monthly] = await Promise.all([
    db.execute({
      sql: `SELECT
              (SELECT COALESCE(SUM(total_amount), 0) FROM pickups WHERE user_id = :userId AND status = 'approved') AS total_earned,
              (SELECT COUNT(*) FROM pickups WHERE user_id = :userId AND status = 'approved') AS approved_count,
              (SELECT COUNT(*) FROM pickups WHERE user_id = :userId AND status = 'pending') AS pending_count,
              (SELECT COALESCE(SUM(amount), 0) FROM withdrawals WHERE user_id = :userId AND status = 'completed') AS total_withdrawn,
              (SELECT COALESCE(SUM(amount), 0) FROM withdrawals WHERE user_id = :userId AND status = 'pending') AS pending_withdrawal`,
      args: { userId },
    }),
    getMonthlyApproved(db, userId),
  ]);

  const t = totalsRes.rows[0];
  return {
    totalEarned: Number(t?.total_earned ?? 0),
    approvedCount: Number(t?.approved_count ?? 0),
    pendingCount: Number(t?.pending_count ?? 0),
    totalWithdrawn: Number(t?.total_withdrawn ?? 0),
    pendingWithdrawal: Number(t?.pending_withdrawal ?? 0),
    monthly,
  };
}
