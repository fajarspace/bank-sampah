import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Akses khusus Admin / Petugas." }, { status: 403 });
    }

    const db = await ensureDb();

    const [settingsRes, statsRes, pickupsRes, withdrawalsRes] = await Promise.all([
      db.execute(`SELECT price_per_liter, updated_at FROM settings WHERE id = 1`),
      db.execute(
        `SELECT COALESCE(SUM(actual_liters), 0) AS total_liters,
                COUNT(*) AS approved_count
         FROM pickups
         WHERE status = 'approved'`
      ),
      db.execute(
        `SELECT p.id, p.user_id, u.name AS user_name, u.email AS user_email,
                p.photo_data, p.address_note, p.whatsapp, p.estimated_liters,
                p.actual_liters, p.price_per_liter, p.total_amount, p.status,
                p.admin_note, p.created_at, p.verified_at
         FROM pickups p
         JOIN users u ON u.id = p.user_id
         ORDER BY CASE WHEN p.status = 'pending' THEN 0 ELSE 1 END, p.created_at DESC
         LIMIT 100`
      ),
      db.execute(
        `SELECT w.id, w.user_id, u.name AS user_name, u.email AS user_email,
                w.ewallet_type, w.ewallet_number, w.amount, w.status,
                w.admin_note, w.created_at, w.processed_at
         FROM withdrawals w
         JOIN users u ON u.id = w.user_id
         ORDER BY CASE WHEN w.status = 'pending' THEN 0 ELSE 1 END, w.created_at DESC
         LIMIT 100`
      ),
    ]);

    const pricePerLiter =
      settingsRes.rows.length > 0
        ? Number(settingsRes.rows[0].price_per_liter)
        : 6000;

    return NextResponse.json({
      pricePerLiter,
      communityTotalLiters: Number(statsRes.rows[0]?.total_liters ?? 0),
      approvedPickupsCount: Number(statsRes.rows[0]?.approved_count ?? 0),
      pickups: pickupsRes.rows.map((r) => ({
        id: String(r.id),
        user_id: String(r.user_id),
        user_name: String(r.user_name),
        user_email: String(r.user_email),
        photo_data: String(r.photo_data),
        address_note: String(r.address_note),
        whatsapp: String(r.whatsapp),
        estimated_liters: Number(r.estimated_liters),
        actual_liters: r.actual_liters !== null ? Number(r.actual_liters) : null,
        price_per_liter: r.price_per_liter !== null ? Number(r.price_per_liter) : null,
        total_amount: r.total_amount !== null ? Number(r.total_amount) : null,
        status: String(r.status),
        admin_note: r.admin_note ? String(r.admin_note) : null,
        created_at: String(r.created_at),
        verified_at: r.verified_at ? String(r.verified_at) : null,
      })),
      withdrawals: withdrawalsRes.rows.map((r) => ({
        id: String(r.id),
        user_id: String(r.user_id),
        user_name: String(r.user_name),
        user_email: String(r.user_email),
        ewallet_type: String(r.ewallet_type),
        ewallet_number: String(r.ewallet_number),
        amount: Number(r.amount),
        status: String(r.status),
        admin_note: r.admin_note ? String(r.admin_note) : null,
        created_at: String(r.created_at),
        processed_at: r.processed_at ? String(r.processed_at) : null,
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json(
      { error: "Gagal memuat dashboard admin." },
      { status: 500 }
    );
  }
}
