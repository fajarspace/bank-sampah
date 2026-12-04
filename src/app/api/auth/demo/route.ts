import { NextResponse } from "next/server";
import {
  isDemoLoginAllowed,
  setSessionCookie,
  upsertGoogleUser,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    if (!isDemoLoginAllowed()) {
      return NextResponse.json(
        { error: "Mode demo dinonaktifkan karena Google Login aktif." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as { account?: string };
    const account = body?.account === "admin" ? "admin" : "warga";

    const demoProfile =
      account === "admin"
        ? {
            email: "admin@banksampah.id",
            name: "Siti Rahma (Petugas)",
            avatarUrl: null,
            forceRole: "admin" as const,
          }
        : {
            email: "warga@demo.banksampah.id",
            name: "Budi Santoso (Warga)",
            avatarUrl: null,
            forceRole: "warga" as const,
          };

    const user = await upsertGoogleUser(demoProfile);
    await setSessionCookie(user.id);

    return NextResponse.json({ user });
  } catch (error) {
    console.error("POST /api/auth/demo error:", error);
    return NextResponse.json(
      { error: "Gagal masuk ke mode demo." },
      { status: 500 }
    );
  }
}
