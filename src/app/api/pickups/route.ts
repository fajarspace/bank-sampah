import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const MAX_PHOTO_DATA_LENGTH = 450_000;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = (await request.json()) as {
      photoData?: string;
      addressNote?: string;
      whatsapp?: string;
      estimatedLiters?: number | string;
    };

    const photoData = typeof body.photoData === "string" ? body.photoData.trim() : "";
    const addressNote = typeof body.addressNote === "string" ? body.addressNote.trim() : "";
    const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    const estimatedLiters = Number(body.estimatedLiters);

    if (!photoData.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Foto lokasi penjemputan wajib diunggah." },
        { status: 400 }
      );
    }

    if (photoData.length > MAX_PHOTO_DATA_LENGTH) {
      return NextResponse.json(
        { error: "Ukuran foto terlalu besar setelah kompresi." },
        { status: 400 }
      );
    }

    if (addressNote.length < 5 || addressNote.length > 300) {
      return NextResponse.json(
        { error: "Patokan alamat harus diisi (5–300 karakter)." },
        { status: 400 }
      );
    }

    if (!/^[0-9+\-\s]{8,20}$/.test(whatsapp)) {
      return NextResponse.json(
        { error: "Nomor WhatsApp tidak valid (contoh: 081234567890)." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(estimatedLiters) || estimatedLiters <= 0 || estimatedLiters > 500) {
      return NextResponse.json(
        { error: "Perkiraan liter harus lebih dari 0 dan maksimal 500 L." },
        { status: 400 }
      );
    }

    const db = await ensureDb();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO pickups (
              id, user_id, photo_data, address_note, whatsapp, estimated_liters, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
      args: [id, user.id, photoData, addressNote, whatsapp, estimatedLiters, createdAt],
    });

    return NextResponse.json(
      {
        pickup: {
          id,
          address_note: addressNote,
          whatsapp,
          estimated_liters: estimatedLiters,
          status: "pending",
          created_at: createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/pickups error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim ajuan setoran." },
      { status: 500 }
    );
  }
}
