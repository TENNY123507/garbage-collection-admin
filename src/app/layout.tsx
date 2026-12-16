import type { Metadata } from "next";
import "./globals.css";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";

export const metadata: Metadata = {
  title: APP_STRINGS.appName,
  description: APP_STRINGS.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: THEME_TOKENS.fonts.sans }}>{children}</body>
    </html>
  );
}
