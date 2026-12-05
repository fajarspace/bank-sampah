import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getWargaStats } from "@/lib/stats";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const db = await ensureDb();

    const [settingsRes, communityRes, stats, pickupsRes, withdrawalsRes] = await Promise.all([
      db.execute(`SELECT price_per_liter FROM settings WHERE id = 1`),
      db.execute(
        `SELECT COALESCE(SUM(actual_liters), 0) AS total_liters
         FROM pickups
         WHERE status = 'approved'`
      ),
      getWargaStats(db, user.id),
      db.execute({
        sql: `SELECT id, photo_data, address_note, whatsapp, estimated_liters,
                     actual_liters, price_per_liter, total_amount, status,
                     admin_note, created_at, verified_at
              FROM pickups
              WHERE user_id = ?
              ORDER BY created_at DESC
              LIMIT 50`,
        args: [user.id],
      }),
      db.execute({
        sql: `SELECT id, ewallet_type, ewallet_number, amount, status,
                     admin_note, created_at, processed_at
              FROM withdrawals
              WHERE user_id = ?
              ORDER BY created_at DESC
              LIMIT 50`,
        args: [user.id],
      }),
    ]);

    const pricePerLiter =
      settingsRes.rows.length > 0
        ? Number(settingsRes.rows[0].price_per_liter)
        : 6000;
    const communityTotalLiters = Number(communityRes.rows[0]?.total_liters ?? 0);

    return NextResponse.json({
      user,
      pricePerLiter,
      communityTotalLiters,
      stats,
      pickups: pickupsRes.rows.map((r) => ({
        id: String(r.id),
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
    console.error("GET /api/warga/dashboard error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data warga." },
      { status: 500 }
    );
  }
}
