# Bank Jelantah — Sistem Pengelolaan Minyak Jelantah

Aplikasi web full-stack (1 folder React/Next.js untuk Frontend & Backend API, siap deploy ke Vercel) untuk pencatatan pengumpulan minyak jelantah warga, verifikasi volume aktual oleh petugas, dan pencairan saldo ke e-wallet.

## Fitur Utama

1. **Login Satu Klik (Google / Mode Demo)**:
   - Mendukung Google Identity Services (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`).
   - Tersedia **Mode Demo** otomatis apabila `NEXT_PUBLIC_GOOGLE_CLIENT_ID` belum diisi, sehingga langsung bisa diuji untuk peran **Warga** dan **Admin / Petugas**.
2. **Mode Warga (1 Halaman Terpadu)**:
   - **Ringkasan Dompet**: Saldo digital (Rp), total jelantah tersalurkan (Liter), metrik total komunitas faktual, dan tombol **Tarik ke E-Wallet** (DANA, GoPay, OVO, ShopeePay).
   - **Form Unggah Foto Lokasi**: Foto otomatis dikompresi di browser (maksimal lebar 600px, format JPEG ~40–80 KB), patokan alamat, nomor WhatsApp, dan perkiraan liter.
   - **Riwayat Sederhana**: Tab **Setoran** dan **Penarikan** dengan status `Menunggu`, `Disetujui` / `Selesai`, dan `Ditolak`.
3. **Mode Admin / Petugas**:
   - **Pengaturan Kurs Ringkas**: Metrik total liter terkumpul dari semua warga secara faktual dan pengaturan harga beli per liter (default **Rp 6.000/L**).
   - **Verifikasi Foto & Timbang**: Melihat foto lokasi, mengisi **Liter Aktual**, lalu **Setujui** (otomatis menambah saldo warga) atau **Tolak**.
   - **Daftar Tarik E-Wallet**: Menandai **Selesai Ditransfer** atau **Tolak** (saldo otomatis dikembalikan ke warga).

## Struktur Database SQLite

Tersimpan di `data/bank-sampah.db` (lokal) dengan 3 tabel utama + 1 tabel pengaturan:
- `users`: akun warga & admin, saldo (`balance`), dan total liter.
- `pickups`: ajuan setoran warga beserta foto terkompresi (`photo_data`), perkiraan liter, dan liter aktual hasil verifikasi.
- `withdrawals`: ajuan pencairan e-wallet warga.
- `settings`: pengaturan `price_per_liter` (default `6000`).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Deploy ke Vercel

1. Push folder ini ke GitHub, lalu import ke **Vercel** (Framework Preset: **Next.js**).
2. Tambahkan Environment Variables di Vercel (lihat `.env.example`):
   - `AUTH_SECRET`: string acak minimal 32 karakter.
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` *(opsional)*: Client ID Google OAuth Web.
   - `ADMIN_EMAILS`: email Google petugas/admin, dipisahkan koma (misal `admin@kampus.ac.id`).
   - `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN` *(disarankan untuk produksi di Vercel)*: agar database SQLite persisten antar serverless invocation (jika dikosongkan, aplikasi otomatis memakai SQLite sementara `/tmp/bank-sampah.db` di Vercel).
