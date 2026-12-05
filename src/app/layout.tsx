import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { AntdProvider } from "@/components/AntdProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bank Jelantah — Sistem Pengelolaan Minyak Jelantah",
  description:
    "Aplikasi pencatatan pengumpulan minyak jelantah warga, verifikasi petugas, dan pencairan saldo e-wallet untuk proyek Teknik Lingkungan.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bank Jelantah",
  },
};

export const viewport: Viewport = {
  themeColor: "#047857",
};

const PWA_EARLY_CAPTURE = `
(function() {
  window.__deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', function(e) {
    e.preventDefault();
    window.__deferredInstallPrompt = e;
    window.dispatchEvent(new Event('pwa-install-ready'));
  });
  window.addEventListener('appinstalled', function() {
    window.__deferredInstallPrompt = null;
    window.dispatchEvent(new Event('pwa-app-installed'));
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function() {});
    });
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen font-sans antialiased">
        <Script id="pwa-early-capture" strategy="beforeInteractive">
          {PWA_EARLY_CAPTURE}
        </Script>
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  );
}
