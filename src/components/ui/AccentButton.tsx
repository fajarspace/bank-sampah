"use client";

import { Button, ConfigProvider, type ButtonProps, type ThemeConfig } from "antd";
import { BRAND } from "@/lib/constants";

const accentTheme: ThemeConfig = {
  components: {
    Button: {
      colorPrimary: BRAND.accent,
      colorPrimaryHover: BRAND.accentHover,
      colorPrimaryActive: BRAND.accentActive,
      primaryColor: BRAND.ink,
      primaryShadow: "none",
      fontWeight: 700,
    },
  },
};

/** Tombol CTA kuning untuk dipakai di atas latar hijau gelap. */
export function AccentButton(props: Omit<ButtonProps, "type">) {
  return (
    <ConfigProvider theme={accentTheme}>
      <Button size="large" {...props} type="primary" />
    </ConfigProvider>
  );
}
