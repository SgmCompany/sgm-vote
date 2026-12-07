import type { Metadata, Viewport } from "next";
import { Do_Hyeon, Gothic_A1 } from "next/font/google";
import { TRIP } from "@/data/trip";
import "./globals.css";

// 제목·지명은 도로 표지판 느낌의 도현체, 본문은 고딕 A1
const display = Do_Hyeon({ weight: "400", subsets: ["latin"], variable: "--font-display", preload: false });
const body = Gothic_A1({ weight: ["400", "600", "700"], subsets: ["latin"], variable: "--font-body", preload: false });

const description = `${TRIP.dates}. 가고 싶은 곳에 투표해 주세요.`;

// Vercel이 주입하는 운영 도메인으로 OG 이미지 절대경로를 만든다
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${TRIP.title} 투표`,
  description,
  openGraph: {
    title: `${TRIP.title}, 어디로 갈까`,
    description,
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#00663f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
