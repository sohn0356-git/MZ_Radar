import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/app-providers";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "Meme Radar",
  description: "요즘 모두가 말하는 밈을 놓치지 마세요.",
  applicationName: "Meme Radar",
  ...(process.env.NEXT_PUBLIC_APP_VERSION ? { other: { "radar-release": process.env.NEXT_PUBLIC_APP_VERSION } } : {}),
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Meme Radar"
  },
  icons: {
    icon: [
      { url: `${basePath}/icons/radar-chat-v2.svg`, type: "image/svg+xml", sizes: "any" },
      { url: `${basePath}/icons/radar-chat-v2-192.png`, type: "image/png", sizes: "192x192" },
      { url: `${basePath}/icons/radar-chat-v2-512.png`, type: "image/png", sizes: "512x512" }
    ],
    apple: [{ url: `${basePath}/icons/radar-chat-v2-192.png`, sizes: "192x192" }]
  }
};

export const viewport: Viewport = {
  themeColor: "#161127",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
