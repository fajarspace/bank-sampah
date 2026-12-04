import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser, mapUserRow } from "@/lib/auth";

const ALLOWED_EWALLETS = new Set(["DANA", "GoPay", "OVO", "ShopeePay"]);

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      address?: string;
      defaultEwalletType?: string | null;
      defaultEwalletNumber?: string | null;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const rawEwType =
      typeof body.defaultEwalletType === "string"
        ? body.defaultEwalletType.trim()
        : "";
    const rawEwNum =
      typeof body.defaultEwalletNumber === "string"
        ? body.defaultEwalletNumber.trim()
        : "";

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Nama lengkap harus diisi (2–80 karakter)." },
        { status: 400 }
      );
    }

    if (!/^[0-9+\-\s]{8,20}$/.test(phone)) {
      return NextResponse.json(
        { error: "Nomor HP / WhatsApp tidak valid (contoh: 081234567890)." },
        { status: 400 }
      );
    }

    if (address.length < 5 || address.length > 300) {
      return NextResponse.json(
        { error: "Alamat lengkap / patokan harus diisi (5–300 karakter)." },
        { status: 400 }
      );
    }

    const defaultEwalletType =
      rawEwType && ALLOWED_EWALLETS.has(rawEwType) ? rawEwType : null;

    if (rawEwNum && !/^[0-9+\-\s]{8,20}$/.test(rawEwNum)) {
      return NextResponse.json(
        { error: "Nomor e-wallet default tidak valid." },
        { status: 400 }
      );
    }

    const defaultEwalletNumber = rawEwNum || null;

    const db = await ensureDb();
    await db.execute({
      sql: `UPDATE users
            SET name = ?,
                phone = ?,
                address = ?,
                default_ewallet_type = ?,
                default_ewallet_number = ?
            WHERE id = ?`,
      args: [
        name,
        phone,
        address,
        defaultEwalletType,
        defaultEwalletNumber,
        user.id,
      ],
    });

    const updatedRes = await db.execute({
      sql: `SELECT id, email, name, avatar_url, phone, address, default_ewallet_type, default_ewallet_number, role, balance, total_liters, created_at
            FROM users WHERE id = ?`,
      args: [user.id],
    });

    const updatedUser = mapUserRow(updatedRes.rows[0] as Record<string, unknown>);
    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan profil." },
      { status: 500 }
    );
  }
}
