import { NextResponse } from "next/server";
import {
  setSessionCookie,
  upsertGoogleUser,
  verifyGoogleIdToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { credential?: string };
    if (!body?.credential || typeof body.credential !== "string") {
      return NextResponse.json(
        { error: "Token Google tidak ditemukan." },
        { status: 400 }
      );
    }

    const googleUser = await verifyGoogleIdToken(body.credential);
    const user = await upsertGoogleUser({
      email: googleUser.email,
      name: googleUser.name,
      avatarUrl: googleUser.picture,
    });

    await setSessionCookie(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("POST /api/auth/google error:", error);
    return NextResponse.json(
      { error: "Verifikasi login Google gagal." },
      { status: 401 }
    );
  }
}
