import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Akses khusus Admin / Petugas." }, { status: 403 });
    }

    const body = (await request.json()) as { pricePerLiter?: number | string };
    const pricePerLiter = Math.round(Number(body.pricePerLiter));

    if (!Number.isFinite(pricePerLiter) || pricePerLiter < 500 || pricePerLiter > 100000) {
      return NextResponse.json(
        { error: "Harga beli per liter harus antara Rp 500 hingga Rp 100.000." },
        { status: 400 }
      );
    }

    const db = await ensureDb();
    await db.execute({
      sql: `UPDATE settings SET price_per_liter = ?, updated_at = ? WHERE id = 1`,
      args: [pricePerLiter, new Date().toISOString()],
    });

    return NextResponse.json({ pricePerLiter });
  } catch (error) {
    console.error("PATCH /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui harga beli per liter." },
      { status: 500 }
    );
  }
}
