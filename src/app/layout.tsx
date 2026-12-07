import type { Metadata, Viewport } from "next";
import { TRIP } from "@/data/trip";
import "./globals.css";

const description = `${TRIP.dates} · 어디로 갈지 투표해 주세요!`;

// Vercel이 주입하는 운영 도메인으로 OG 이미지 절대경로를 만든다
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${TRIP.title} 투표`,
  description,
  openGraph: {
    title: `❄️ ${TRIP.title} 어디로 갈까?`,
    description,
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
