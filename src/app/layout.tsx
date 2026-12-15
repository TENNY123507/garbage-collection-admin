import type { Metadata } from "next";
import "./globals.css";
import { APP_STRINGS } from "@/constants/strings";

export const metadata: Metadata = {
  title: APP_STRINGS.appName,
  description: APP_STRINGS.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
