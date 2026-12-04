import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import {
  getCurrentUser,
  isDemoLoginAllowed,
} from "@/lib/auth";

export async function GET() {
  try {
    const db = await ensureDb();
    const user = await getCurrentUser();

    const settingsRes = await db.execute(
      `SELECT price_per_liter FROM settings WHERE id = 1`
    );
    const pricePerLiter =
      settingsRes.rows.length > 0
        ? Number(settingsRes.rows[0].price_per_liter)
        : 6000;

    const litersRes = await db.execute(
      `SELECT COALESCE(SUM(actual_liters), 0) AS total_liters
       FROM pickups
       WHERE status = 'approved'`
    );
    const communityTotalLiters = Number(litersRes.rows[0]?.total_liters ?? 0);

    return NextResponse.json({
      user,
      googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || null,
      demoAllowed: isDemoLoginAllowed(),
      pricePerLiter,
      communityTotalLiters,
    });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json(
      { error: "Gagal memuat sesi pengguna." },
      { status: 500 }
    );
  }
}
