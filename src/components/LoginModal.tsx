"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Button, Divider, Modal, Spin, Typography } from "antd";
import { SafetyCertificateOutlined, UserOutlined } from "@ant-design/icons";
import { BrandMark } from "./ui/BrandLogo";
import type { UserProfile } from "./types";

const { Text, Title } = Typography;

interface GoogleCredentialResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: number;
              text?: string;
              shape?: "rectangular" | "pill";
            }
          ) => void;
        };
      };
    };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";

interface LoginModalProps {
  open: boolean;
  googleClientId: string | null;
  demoAllowed: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export function LoginModal({
  open,
  googleClientId,
  demoAllowed,
  onClose,
  onSuccess,
}: LoginModalProps) {
  const [loading, setLoading] = useState<"google" | "warga" | "admin" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [gsiStatus, setGsiStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  // Callback ref disimpan di state: isi Modal baru ter-mount setelah `open`
  // berubah, jadi efek harus jalan ulang ketika elemen ini tersedia.
  const [googleBtnEl, setGoogleBtnEl] = useState<HTMLDivElement | null>(null);

  // Simpan callback terbaru di ref agar tombol Google tidak di-init ulang tiap render
  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  });

  useEffect(() => {
    if (!open || !googleClientId || !googleBtnEl) return;
    setGsiStatus("loading");

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id) {
        setGsiStatus("error");
        return;
      }
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response.credential) return;
          setError(null);
          setLoading("google");
          try {
            const res = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || "Login Google gagal.");
            }
            onSuccessRef.current(data.user);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Login Google gagal.");
          } finally {
            setLoading(null);
          }
        },
      });
      googleBtnEl.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnEl, {
        theme: "outline",
        size: "large",
        width: 300,
        text: "signin_with",
        shape: "rectangular",
      });
      setGsiStatus("ready");
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SRC}"]`
    );
    const script = existingScript ?? document.createElement("script");
    const handleError = () => {
      // Hapus agar percobaan berikutnya (buka ulang modal) memuat ulang script
      script.remove();
      setGsiStatus("error");
    };
    script.addEventListener("load", initGoogleButton);
    script.addEventListener("error", handleError);
    if (!existingScript) {
      script.src = GSI_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    return () => {
      script.removeEventListener("load", initGoogleButton);
      script.removeEventListener("error", handleError);
    };
  }, [open, googleClientId, googleBtnEl]);

  async function handleDemoLogin(account: "warga" | "admin") {
    setError(null);
    setLoading(account);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk ke akun demo.");
      }
      onSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk ke akun demo.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={420}
      destroyOnHidden
    >
      <div className="flex flex-col items-center pt-2 text-center">
        <div className="mb-3">
          <BrandMark size="lg" />
        </div>
        <Title level={4} style={{ margin: "0 0 4px 0" }}>
          Masuk ke Bank Jelantah
        </Title>
        <Text type="secondary" style={{ fontSize: 13 }}>
          Satu aplikasi untuk Warga penyetor dan Petugas verifikator.
        </Text>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        {error && (
          <Alert
            type="error"
            showIcon
            title={error}
            closable
            onClose={() => setError(null)}
          />
        )}

        {googleClientId ? (
          <div className="flex flex-col items-center gap-2">
            {gsiStatus === "loading" && (
              <div className="flex h-11 items-center gap-2 text-xs text-slate-500">
                <Spin size="small" />
                Memuat tombol Google...
              </div>
            )}
            {gsiStatus === "error" && (
              <Alert
                type="error"
                showIcon
                style={{ width: "100%" }}
                title="Tombol Google gagal dimuat"
                description="Periksa koneksi internet atau ekstensi pemblokir iklan, lalu buka ulang jendela ini."
              />
            )}
            <div ref={setGoogleBtnEl} className="flex min-h-0 justify-center" />
            {loading === "google" && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                Memverifikasi akun Google...
              </Text>
            )}
          </div>
        ) : (
          <Alert
            type="warning"
            showIcon
            title="Google OAuth belum diisi"
            description={
              <span className="text-xs">
                <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> kosong. Silakan masuk
                menggunakan akun demo di bawah ini.
              </span>
            }
          />
        )}

        {demoAllowed && (
          <>
            <Divider plain style={{ margin: "4px 0", fontSize: 11 }}>
              MASUK CEPAT (MODE DEMO)
            </Divider>
            <div className="flex flex-col gap-2.5">
              <Button
                block
                size="large"
                icon={<UserOutlined />}
                loading={loading === "warga"}
                disabled={loading !== null && loading !== "warga"}
                onClick={() => handleDemoLogin("warga")}
              >
                Masuk sebagai Warga (Budi Santoso)
              </Button>
              <Button
                block
                type="primary"
                size="large"
                icon={<SafetyCertificateOutlined />}
                loading={loading === "admin"}
                disabled={loading !== null && loading !== "admin"}
                onClick={() => handleDemoLogin("admin")}
              >
                Masuk sebagai Admin / Petugas
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
