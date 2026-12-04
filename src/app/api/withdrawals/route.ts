import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const ALLOWED_EWALLETS = new Set(["DANA", "GoPay", "OVO", "ShopeePay"]);

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = (await request.json()) as {
      ewalletType?: string;
      ewalletNumber?: string;
      amount?: number | string;
    };

    const ewalletType = typeof body.ewalletType === "string" ? body.ewalletType.trim() : "";
    const ewalletNumber = typeof body.ewalletNumber === "string" ? body.ewalletNumber.trim() : "";
    const amount = Math.floor(Number(body.amount));

    if (!ALLOWED_EWALLETS.has(ewalletType)) {
      return NextResponse.json(
        { error: "Pilih e-wallet tujuan yang valid (DANA, GoPay, OVO, atau ShopeePay)." },
        { status: 400 }
      );
    }

    if (!/^[0-9+\-\s]{8,20}$/.test(ewalletNumber)) {
      return NextResponse.json(
        { error: "Nomor HP / e-wallet tujuan tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount < 1000) {
      return NextResponse.json(
        { error: "Minimal penarikan adalah Rp 1.000." },
        { status: 400 }
      );
    }

    const db = await ensureDb();
    const tx = await db.transaction("write");

    try {
      const debitRes = await tx.execute({
        sql: `UPDATE users SET balance = balance - ? WHERE id = ? AND balance >= ?`,
        args: [amount, user.id, amount],
      });

      if (debitRes.rowsAffected === 0) {
        await tx.rollback();
        return NextResponse.json(
          { error: "Saldo digital tidak mencukupi untuk penarikan ini." },
          { status: 400 }
        );
      }

      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      await tx.execute({
        sql: `INSERT INTO withdrawals (
                id, user_id, ewallet_type, ewallet_number, amount, status, created_at
              ) VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
        args: [id, user.id, ewalletType, ewalletNumber, amount, createdAt],
      });

      await tx.commit();

      return NextResponse.json(
        {
          withdrawal: {
            id,
            ewallet_type: ewalletType,
            ewallet_number: ewalletNumber,
            amount,
            status: "pending",
            created_at: createdAt,
          },
        },
        { status: 201 }
      );
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  } catch (error) {
    console.error("POST /api/withdrawals error:", error);
    return NextResponse.json(
      { error: "Gagal mengajukan penarikan saldo." },
      { status: 500 }
    );
  }
}
