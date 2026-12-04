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
      action?: "complete" | "reject";
      adminNote?: string;
    };

    const action = body.action;
    if (action !== "complete" && action !== "reject") {
      return NextResponse.json({ error: "Aksi pencairan tidak valid." }, { status: 400 });
    }

    const adminNote =
      typeof body.adminNote === "string" && body.adminNote.trim().length > 0
        ? body.adminNote.trim().slice(0, 200)
        : null;

    const db = await ensureDb();
    const tx = await db.transaction("write");

    try {
      const wdRes = await tx.execute({
        sql: `SELECT id, user_id, amount, status FROM withdrawals WHERE id = ?`,
        args: [id],
      });

      if (wdRes.rows.length === 0) {
        await tx.rollback();
        return NextResponse.json(
          { error: "Data penarikan tidak ditemukan." },
          { status: 404 }
        );
      }

      const wdRow = wdRes.rows[0];
      if (String(wdRow.status) !== "pending") {
        await tx.rollback();
        return NextResponse.json(
          { error: "Penarikan ini sudah diproses sebelumnya." },
          { status: 409 }
        );
      }

      const now = new Date().toISOString();

      if (action === "complete") {
        await tx.execute({
          sql: `UPDATE withdrawals
                SET status = 'completed',
                    admin_note = ?,
                    processed_at = ?
                WHERE id = ? AND status = 'pending'`,
          args: [adminNote, now, id],
        });

        await tx.commit();
        return NextResponse.json({ status: "completed" });
      }

      await tx.execute({
        sql: `UPDATE withdrawals
              SET status = 'rejected',
                  admin_note = ?,
                  processed_at = ?
              WHERE id = ? AND status = 'pending'`,
        args: [adminNote, now, id],
      });

      await tx.execute({
        sql: `UPDATE users SET balance = balance + ? WHERE id = ?`,
        args: [Number(wdRow.amount), String(wdRow.user_id)],
      });

      await tx.commit();
      return NextResponse.json({ status: "rejected", refunded: true });
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  } catch (error) {
    console.error("POST /api/admin/withdrawals/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pencairan e-wallet." },
      { status: 500 }
    );
  }
}
