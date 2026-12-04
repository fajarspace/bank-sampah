import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bank Jelantah — Sistem Pengelolaan Minyak Jelantah",
  description:
    "Aplikasi pencatatan pengumpulan minyak jelantah warga, verifikasi petugas, dan pencairan saldo e-wallet untuk proyek Teknik Lingkungan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
