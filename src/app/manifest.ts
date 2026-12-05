import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Bank Jelantah — Sistem Pengelolaan Minyak Jelantah",
    short_name: "Bank Jelantah",
    description:
      "Aplikasi pengumpulan minyak jelantah warga, verifikasi petugas, dan pencairan saldo e-wallet.",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f8f5",
    theme_color: "#047857",
    orientation: "portrait",
    categories: ["lifestyle", "utilities", "finance"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
