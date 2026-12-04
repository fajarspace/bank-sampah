# Bank Sampah — Sistem Pengelolaan Minyak Jelantah (Versi Ringkas)

Aplikasi web sederhana untuk tugas atau proyek mahasiswa Teknik Lingkungan dalam mengelola pengumpulan minyak jelantah warga: warga cukup mengunggah foto lokasi penjemputan, petugas memverifikasi volume aktual secara manual, dan sistem mengubahnya menjadi saldo digital yang dapat ditarik ke e-wallet.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Rencana ini disederhanakan khusus agar mudah dibangun, dipahami, dan dipresentasikan untuk kebutuhan mahasiswa Teknik Lingkungan, dengan tetap mempertahankan seluruh alur inti yang Anda pilih.

* **Kesederhanaan Struktur (Revisi)**: Skema database diringkas menjadi hanya **3 koleksi utama** (`users`, `pickups`, `withdrawals`) plus 1 dokumen pengaturan harga (`settings`), tanpa tabel buku besar terpisah.
* **Warga & Admin dalam 1 Aplikasi**: Pengguna masuk dengan akun Google. Warga melihat 1 halaman ringkas (Saldo + Form Setor Foto + Riwayat), sedangkan Admin punya 1 tab tambahan untuk verifikasi foto & pencairan e-wallet.
* **Verifikasi Manual Petugas**: Petugas melihat foto lokasi penjemputan, mengisi **liter aktual** hasil penimbangan, lalu klik **Setujui** untuk menambahkan saldo ke akun warga.
* **Penyimpanan Permanen**: gunakan sqlite
* **Fokus Teknik Lingkungan (Tanpa Fitur Berlebihan)**: Menampilkan ringkasan volume jelantah yang berhasil dikumpulkan (dalam Liter) secara faktual dari data setoran yang disetujui sebagai metrik dampak pengelolaan limbah.

---

### 1. Overview & Core Concept

* **Apa yang Dilakukan Aplikasi**:
  Menyediakan pencatatan digital sederhana untuk program bank sampah minyak jelantah (skala kampus, RT/RW, atau komunitas binaan mahasiswa Teknik Lingkungan).
* **Alur Kerja Inti**:
  1. **Warga Setor**: Login Google -> Unggah foto lokasi/wadah jelantah + tulis patokan alamat & perkiraan liter -> Kirim.
  2. **Petugas Verifikasi**: Cek foto lokasi -> Jemput & ukur liter aktual -> Klik **Setujui** -> Saldo warga otomatis bertambah (`liter aktual × harga/liter`).
  3. **Warga Cairkan Saldo**: Cek saldo & riwayat -> Ajukan tarik ke e-wallet (DANA/GoPay/OVO/ShopeePay) -> Petugas menandai transfer selesai.

---

### 2. User Experience & Visual Design

#### Tampilan Dibuat Ringkas (Hanya 2 Mode Utama)

1. **Tampilan Warga (1 Halaman Terpadu)**:
   * **Bagian Atas — Ringkasan Dompet**: Menampilkan total **Saldo Digital (Rp)**, **Total Jelantah Terkumpul (Liter)**, dan 1 tombol **Tarik ke E-Wallet** (membuka dialog sederhana).
   * **Bagian Tengah — Form Unggah Foto Lokasi**: Input unggah/kamera foto lokasi penjemputan (dengan pratinjau langsung), kolom patokan alamat, nomor WhatsApp, dan perkiraan liter.
   * **Bagian Bawah — Riwayat Sederhana**: Dua tab kecil (`Setoran` dan `Penarikan`) berisi daftar status (`Menunggu`, `Disetujui`, `Ditolak`) beserta nominalnya.
2. **Tampilan Admin / Petugas (Khusus Admin)**:
   * **Pengaturan Kurs Ringkas**: Menampilkan total liter terkumpul dari semua warga dan input ubah harga beli per liter (default **Rp 6.000/L**).
   * **Daftar Verifikasi Foto**: Menampilkan kartu/baris antrean berstatus `Menunggu`, lengkap dengan foto lokasi, alamat, input angka **Liter Aktual**, tombol **Setujui**, dan tombol **Tolak**.
   * **Daftar Tarik E-Wallet**: Menampilkan ajuan penarikan warga (e-wallet, nomor tujuan, nominal) dengan tombol **Selesai Ditransfer** atau **Tolak**.
---

### 3. Key Product Decisions & Trade-Offs

1. **Menyatukan Foto Terkompresi di Dokumen Setoran (`pickups`)**
   * *Pilihan*: Foto lokasi yang diunggah warga otomatis diperkecil di browser (maksimal lebar 600px, JPEG ~40–80 KB) dan disimpan langsung di field dokumen `pickups`.
   * *Mengapa*: Untuk skala proyek mahasiswa dengan puluhan hingga ratusan transaksi, cara ini menghilangkan kebutuhan membuat koleksi foto terpisah maupun setup Cloud Storage tambahan—cukup 1 query untuk menampilkan antrean sekaligus fotonya.
2. **Menghilangkan Koleksi Buku Besar Terpisah (`transactions`)**
   * *Pilihan*: Riwayat mutasi warga langsung dibaca dari dua koleksi yang sudah ada: `pickups` (uang masuk) dan `withdrawals` (uang keluar).
   * *Mengapa*: Mengurangi kerumitan kode dan menjaga database tetap sangat ringan serta mudah diaudit.
3. **Login Satu Klik dengan Google**
   * *Pilihan*: Menggunakan Google Login

---

### 4. Technical Architecture & Data Strategy

saya mau fe dan be nya 1 folder react dan deploy di vercel

#### Diagram Alur Sederhana

```
┌───────────────────────────────────────────────────────────────────┐
│                   Aplikasi Web React                              │
│   Header: Logo Bank Sampah |  Switch Warga / Admin  |  Akun       │
├─────────────────────────────────┬─────────────────────────────────┤
│          Mode Warga             │       Mode Admin / Petugas      │
│  1. Lihat Saldo & Total Liter   │  1. Atur Harga / Liter          │
│  2. Unggah Foto Lokasi + Alamat │  2. Lihat Foto & Isi Liter Nyata│
│  3. Tarik Saldo ke E-Wallet     │  3. Setujui Setoran & Pencairan │
│  4. Riwayat Setoran & Tarik     │                                 │
└────────────────┬────────────────┴────────────────┬────────────────┘
```
