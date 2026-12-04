import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import { ensureDb } from "./db";

export const SESSION_COOKIE_NAME = "bs_session";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs")
);

export type EwalletType = "DANA" | "GoPay" | "OVO" | "ShopeePay";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  phone: string | null;
  address: string | null;
  default_ewallet_type: EwalletType | null;
  default_ewallet_number: string | null;
  role: "warga" | "admin";
  balance: number;
  total_liters: number;
  created_at: string;
}

const USER_SELECT_COLUMNS = `id, email, name, avatar_url, phone, address, default_ewallet_type, default_ewallet_number, role, balance, total_liters, created_at`;

export function mapUserRow(row: Record<string, unknown>): UserRecord {
  const ew = row.default_ewallet_type ? String(row.default_ewallet_type) : null;
  const validEw =
    ew === "DANA" || ew === "GoPay" || ew === "OVO" || ew === "ShopeePay"
      ? ew
      : null;

  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    avatar_url: row.avatar_url ? String(row.avatar_url) : null,
    phone: row.phone ? String(row.phone) : null,
    address: row.address ? String(row.address) : null,
    default_ewallet_type: validEw,
    default_ewallet_number: row.default_ewallet_number
      ? String(row.default_ewallet_number)
      : null,
    role: String(row.role) === "admin" ? "admin" : "warga",
    balance: Number(row.balance),
    total_liters: Number(row.total_liters),
    created_at: String(row.created_at),
  };
}

function getAuthSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    "bank-sampah-jelantah-dev-secret-key-please-change-in-prod";
  return new TextEncoder().encode(secret);
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim());
}

export function isDemoLoginAllowed(): boolean {
  if (!isGoogleAuthConfigured()) return true;
  return process.env.ALLOW_DEMO_LOGIN === "true";
}

export function isAdminEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS?.trim() || "admin@banksampah.id";
  const admins = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.trim().toLowerCase());
}

export async function verifyGoogleIdToken(credential: string): Promise<{
  sub: string;
  email: string;
  name: string;
  picture: string | null;
}> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    throw new Error("NEXT_PUBLIC_GOOGLE_CLIENT_ID belum dikonfigurasi");
  }

  const { payload } = await jwtVerify(credential, GOOGLE_JWKS, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
  });

  if (!payload.email_verified || typeof payload.email !== "string") {
    throw new Error("Email Google belum terverifikasi");
  }

  return {
    sub: String(payload.sub || crypto.randomUUID()),
    email: payload.email.toLowerCase(),
    name: typeof payload.name === "string" ? payload.name : payload.email,
    picture: typeof payload.picture === "string" ? payload.picture : null,
  };
}

export async function upsertGoogleUser(input: {
  email: string;
  name: string;
  avatarUrl: string | null;
  forceRole?: "warga" | "admin";
}): Promise<UserRecord> {
  const db = await ensureDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  const shouldBeAdmin =
    input.forceRole === "admin" || isAdminEmail(normalizedEmail);

  const existing = await db.execute({
    sql: `SELECT ${USER_SELECT_COLUMNS} FROM users WHERE email = ?`,
    args: [normalizedEmail],
  });

  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    const nextRole = shouldBeAdmin ? "admin" : (String(row.role) as "warga" | "admin");
    const keptName = String(row.name || "").trim() || input.name;
    const nextAvatar = input.avatarUrl ?? (row.avatar_url ? String(row.avatar_url) : null);
    await db.execute({
      sql: `UPDATE users SET name = ?, avatar_url = ?, role = ? WHERE id = ?`,
      args: [keptName, nextAvatar, nextRole, String(row.id)],
    });
    return mapUserRow({
      ...row,
      name: keptName,
      avatar_url: nextAvatar,
      role: nextRole,
    });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const role: "warga" | "admin" = shouldBeAdmin ? "admin" : "warga";

  await db.execute({
    sql: `INSERT INTO users (id, email, name, avatar_url, role, balance, total_liters, created_at)
          VALUES (?, ?, ?, ?, ?, 0, 0, ?)`,
    args: [id, normalizedEmail, input.name, input.avatarUrl, role, now],
  });

  return {
    id,
    email: normalizedEmail,
    name: input.name,
    avatar_url: input.avatarUrl,
    phone: null,
    address: null,
    default_ewallet_type: null,
    default_ewallet_number: null,
    role,
    balance: 0,
    total_liters: 0,
    created_at: now,
  };
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAuthSecret());
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = await createSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    const userId = payload.sub;
    if (!userId) return null;

    const db = await ensureDb();
    const res = await db.execute({
      sql: `SELECT ${USER_SELECT_COLUMNS} FROM users WHERE id = ?`,
      args: [userId],
    });
    if (res.rows.length === 0) return null;
    return mapUserRow(res.rows[0] as Record<string, unknown>);
  } catch {
    return null;
  }
}
