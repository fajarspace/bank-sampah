import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Akses khusus Admin / Petugas." }, { status: 403 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      action?: "approve" | "reject";
      actualLiters?: number | string;
      adminNote?: string;
    };

    const action = body.action;
    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Aksi verifikasi tidak valid." }, { status: 400 });
    }

    const adminNote =
      typeof body.adminNote === "string" && body.adminNote.trim().length > 0
        ? body.adminNote.trim().slice(0, 200)
        : null;

    const db = await ensureDb();
    const tx = await db.transaction("write");

    try {
      const pickupRes = await tx.execute({
        sql: `SELECT id, user_id, status FROM pickups WHERE id = ?`,
        args: [id],
      });

      if (pickupRes.rows.length === 0) {
        await tx.rollback();
        return NextResponse.json({ error: "Data setoran tidak ditemukan." }, { status: 404 });
      }

      const pickupRow = pickupRes.rows[0];
      if (String(pickupRow.status) !== "pending") {
        await tx.rollback();
        return NextResponse.json(
          { error: "Setoran ini sudah diverifikasi sebelumnya." },
          { status: 409 }
        );
      }

      const now = new Date().toISOString();

      if (action === "approve") {
        const actualLiters = Number(body.actualLiters);
        if (!Number.isFinite(actualLiters) || actualLiters <= 0 || actualLiters > 1000) {
          await tx.rollback();
          return NextResponse.json(
            { error: "Liter aktual harus diisi angka lebih dari 0 (maksimal 1000 L)." },
            { status: 400 }
          );
        }

        const settingsRes = await tx.execute(
          `SELECT price_per_liter FROM settings WHERE id = 1`
        );
        const pricePerLiter =
          settingsRes.rows.length > 0
            ? Number(settingsRes.rows[0].price_per_liter)
            : 6000;

        const totalAmount = Math.round(actualLiters * pricePerLiter);

        await tx.execute({
          sql: `UPDATE pickups
                SET status = 'approved',
                    actual_liters = ?,
                    price_per_liter = ?,
                    total_amount = ?,
                    admin_note = ?,
                    verified_at = ?
                WHERE id = ? AND status = 'pending'`,
          args: [actualLiters, pricePerLiter, totalAmount, adminNote, now, id],
        });

        await tx.execute({
          sql: `UPDATE users
                SET balance = balance + ?,
                    total_liters = total_liters + ?
                WHERE id = ?`,
          args: [totalAmount, actualLiters, String(pickupRow.user_id)],
        });

        await tx.commit();
        return NextResponse.json({
          status: "approved",
          actualLiters,
          pricePerLiter,
          totalAmount,
        });
      }

      await tx.execute({
        sql: `UPDATE pickups
              SET status = 'rejected',
                  admin_note = ?,
                  verified_at = ?
              WHERE id = ? AND status = 'pending'`,
        args: [adminNote, now, id],
      });

      await tx.commit();
      return NextResponse.json({ status: "rejected" });
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  } catch (error) {
    console.error("POST /api/admin/pickups/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memverifikasi setoran." },
      { status: 500 }
    );
  }
}
