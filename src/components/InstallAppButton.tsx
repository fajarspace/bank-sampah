"use client";

import { useEffect, useState } from "react";
import { Alert, App, Button, Modal, Space, Tag, Typography } from "antd";
import {
  CheckCircleOutlined,
  DownloadOutlined,
  MobileOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __deferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

interface InstallAppButtonProps {
  variant?: "hero" | "banner";
}

export function InstallAppButton({ variant = "hero" }: InstallAppButtonProps) {
  const { message } = App.useApp();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      nav.standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    // Ambil event beforeinstallprompt yang sudah tertangkap sebelum hidrasi React
    if (window.__deferredInstallPrompt) {
      setDeferredPrompt(window.__deferredInstallPrompt);
    }

    const handleReady = () => {
      if (window.__deferredInstallPrompt) {
        setDeferredPrompt(window.__deferredInstallPrompt);
      }
    };

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const evt = e as BeforeInstallPromptEvent;
      window.__deferredInstallPrompt = evt;
      setDeferredPrompt(evt);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      window.__deferredInstallPrompt = null;
      setGuideOpen(false);
    };

    window.addEventListener("pwa-install-ready", handleReady);
    window.addEventListener("pwa-app-installed", handleInstalled);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("pwa-install-ready", handleReady);
      window.removeEventListener("pwa-app-installed", handleInstalled);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function handleInstallClick() {
    const promptEvt = deferredPrompt ?? window.__deferredInstallPrompt ?? null;
    if (promptEvt) {
      setInstalling(true);
      try {
        await promptEvt.prompt();
        const choice = await promptEvt.userChoice;
        if (choice.outcome === "accepted") {
          setIsInstalled(true);
          message.success("Bank Jelantah berhasil dipasang ke Home Screen!");
        }
      } finally {
        setDeferredPrompt(null);
        window.__deferredInstallPrompt = null;
        setInstalling(false);
      }
      return;
    }
    setGuideOpen(true);
  }

  if (isInstalled) {
    return (
      <Tag
        icon={<CheckCircleOutlined />}
        color="green"
        style={{
          margin: 0,
          height: 46,
          padding: "0 16px",
          fontSize: 13,
          fontWeight: 600,
          borderRadius: 12,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        Terpasang di Home Screen
      </Tag>
    );
  }

  return (
    <>
      <Button
        size="large"
        loading={installing}
        icon={<DownloadOutlined />}
        onClick={handleInstallClick}
        {...(variant === "banner"
          ? {
              style: {
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                borderColor: "rgba(255, 255, 255, 0.4)",
                color: "#ffffff",
                boxShadow: "none",
              },
            }
          : { color: "primary" as const, variant: "outlined" as const })}
      >
        Install di Home Screen
      </Button>

      <Modal
        open={guideOpen}
        onCancel={() => setGuideOpen(false)}
        footer={[
          <Button
            key="ok"
            type="primary"
            onClick={() => setGuideOpen(false)}
          >
            Mengerti
          </Button>,
        ]}
        centered
        title={
          <Space>
            <MobileOutlined style={{ color: "#047857" }} />
            <span>Pasang Bank Jelantah di Home Screen</span>
          </Space>
        }
      >
        <Text
          type="secondary"
          style={{ fontSize: 13, display: "block", marginBottom: 14 }}
        >
          {isIos
            ? "Safari di iPhone/iPad mewajibkan penambahan ke layar utama melalui menu Bagikan:"
            : "Browser ini belum memunculkan dialog install otomatis (biasanya karena mode Incognito, sudah terpasang, atau akses non-HTTPS). Anda bisa pasang manual:"}
        </Text>

        {isIos ? (
          <Alert
            type="success"
            title={
              <Title level={5} style={{ margin: "0 0 8px 0", fontSize: 13 }}>
                Panduan iPhone / iPad (Safari)
              </Title>
            }
            description={
              <ol className="m-0 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                <li>
                  Ketuk tombol{" "}
                  <strong>
                    <ShareAltOutlined /> Bagikan (Share)
                  </strong>{" "}
                  di bar Safari.
                </li>
                <li>
                  Gulir lalu pilih{" "}
                  <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> di pojok kanan atas.
                </li>
              </ol>
            }
          />
        ) : (
          <Alert
            type="success"
            title={
              <Title level={5} style={{ margin: "0 0 8px 0", fontSize: 13 }}>
                Panduan Android / Chrome Desktop
              </Title>
            }
            description={
              <ol className="m-0 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                <li>
                  Buka menu browser (ikon <strong>⋮</strong> di pojok kanan atas
                  atau ikon install di address bar).
                </li>
                <li>
                  Pilih{" "}
                  <strong>
                    Tambahkan ke layar utama / Install Bank Jelantah
                  </strong>
                  .
                </li>
                <li>
                  Konfirmasi <strong>Install</strong> untuk menyimpan ikon di
                  layar utama.
                </li>
              </ol>
            }
          />
        )}
      </Modal>
    </>
  );
}
