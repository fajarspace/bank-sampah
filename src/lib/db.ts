import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";

let clientInstance: Client | null = null;
let initPromise: Promise<void> | null = null;

function resolveDbConfig(): { url: string; authToken?: string } {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  if (tursoUrl) {
    return {
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
    };
  }

  if (process.env.VERCEL) {
    return { url: "file:/tmp/bank-sampah.db" };
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return { url: `file:${path.join(dataDir, "bank-sampah.db")}` };
}

export function getDb(): Client {
  if (!clientInstance) {
    const config = resolveDbConfig();
    clientInstance = createClient(config);
  }
  return clientInstance;
}

export async function ensureDb(): Promise<Client> {
  const db = getDb();
  if (!initPromise) {
    initPromise = (async () => {
      await db.executeMultiple(`
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          avatar_url TEXT,
          phone TEXT,
          address TEXT,
          default_ewallet_type TEXT CHECK (default_ewallet_type IN ('DANA', 'GoPay', 'OVO', 'ShopeePay')),
          default_ewallet_number TEXT,
          role TEXT NOT NULL DEFAULT 'warga' CHECK (role IN ('warga', 'admin')),
          balance INTEGER NOT NULL DEFAULT 0,
          total_liters REAL NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS pickups (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          photo_data TEXT NOT NULL,
          address_note TEXT NOT NULL,
          whatsapp TEXT NOT NULL,
          estimated_liters REAL NOT NULL,
          actual_liters REAL,
          price_per_liter INTEGER,
          total_amount INTEGER,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
          admin_note TEXT,
          created_at TEXT NOT NULL,
          verified_at TEXT
        );

        CREATE TABLE IF NOT EXISTS withdrawals (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          ewallet_type TEXT NOT NULL CHECK (ewallet_type IN ('DANA', 'GoPay', 'OVO', 'ShopeePay')),
          ewallet_number TEXT NOT NULL,
          amount INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
          admin_note TEXT,
          created_at TEXT NOT NULL,
          processed_at TEXT
        );

        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          price_per_liter INTEGER NOT NULL DEFAULT 6000,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_pickups_user_created ON pickups(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_pickups_status_created ON pickups(status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_withdrawals_user_created ON withdrawals(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_withdrawals_status_created ON withdrawals(status, created_at DESC);
      `);

      await db.execute({
        sql: `INSERT OR IGNORE INTO settings (id, price_per_liter, updated_at) VALUES (1, 6000, ?)`,
        args: [new Date().toISOString()],
      });

      // Migrasi aman untuk database SQLite lama yang belum memiliki kolom profil
      const tableInfo = await db.execute(`PRAGMA table_info(users)`);
      const existingCols = new Set(tableInfo.rows.map((r) => String(r.name)));
      const profileCols: Array<[string, string]> = [
        ["phone", "TEXT"],
        ["address", "TEXT"],
        ["default_ewallet_type", "TEXT"],
        ["default_ewallet_number", "TEXT"],
      ];
      for (const [col, def] of profileCols) {
        if (!existingCols.has(col)) {
          await db.execute(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return db;
}
