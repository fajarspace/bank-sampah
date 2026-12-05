"use client";

import type { ReactNode } from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider, type ThemeConfig } from "antd";
import idID from "antd/locale/id_ID";
import { BRAND } from "@/lib/constants";

const theme: ThemeConfig = {
  token: {
    colorPrimary: BRAND.primary,
    colorSuccess: "#059669",
    colorWarning: "#d97706",
    colorError: "#e11d48",
    colorInfo: "#0d9488",
    colorLink: BRAND.primary,
    colorBgLayout: BRAND.background,
    borderRadius: 10,
    borderRadiusLG: 14,
    fontFamily:
      'var(--font-jakarta), "Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  components: {
    Card: {
      borderRadiusLG: 16,
    },
    Button: {
      fontWeight: 600,
      controlHeight: 40,
      controlHeightLG: 46,
      paddingInlineLG: 22,
      borderRadius: 10,
      borderRadiusLG: 12,
    },
    Input: {
      controlHeight: 40,
    },
    InputNumber: {
      controlHeight: 40,
    },
    Modal: {
      borderRadiusLG: 16,
    },
  },
};

export function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider locale={idID} theme={theme}>
        <App>{children}</App>
      </ConfigProvider>
    </AntdRegistry>
  );
}
