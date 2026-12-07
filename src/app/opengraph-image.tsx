import { ImageResponse } from "next/og";

// 기본 폰트에 한글 글리프가 없어 미리보기 이미지는 영문으로 구성
export const alt = "SGM Winter Trip 2027 Vote";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#00663f",
          border: "18px solid #00663f",
          outline: "6px solid white",
          outlineOffset: "-30px",
          color: "white",
          fontSize: 72,
          fontWeight: 700,
        }}
      >
        <div>SGM Winter Trip</div>
        <div style={{ fontSize: 44,  marginTop: 16 }}>Jan 16 - 17, 2027. Where to?</div>
      </div>
    ),
    size,
  );
}
