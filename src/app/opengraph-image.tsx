import { ImageResponse } from "next/og";
import { CANDIDATES } from "@/data/trip";
import { loadImageFont } from "@/lib/image-font";

// 카톡 링크 미리보기. 초록 도로 표지판 모양
export const alt = "SGM 겨울여행 어디로 갈까";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GREEN = "#00663f";
const WHITE = "#ffffff";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 36, background: GREEN }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            border: `8px solid ${WHITE}`,
            borderRadius: 32,
            padding: "44px 56px",
            color: WHITE,
            fontFamily: "DoHyeon",
          }}
        >
          <div style={{ fontSize: 40 }}>2027년 1월 16일 토 ~ 17일</div>
          <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 120, lineHeight: 1.05 }}>
              <span>SGM 겨울여행</span>
              <span>어디로 갈까</span>
            </div>
            {/* 표지판의 직진·우회전 화살표 */}
            <svg width="190" height="240" viewBox="0 0 190 240">
              <path d="M70 240 V120 Q70 80 110 80 H130 V40 L190 100 L130 160 V120 H110 V240 Z" fill={WHITE} />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              paddingTop: 24,
              borderTop: `6px solid ${WHITE}`,
              fontSize: 44,
            }}
          >
            <span>후보 {CANDIDATES.length}곳 중에 골라 주세요</span>
            <span style={{ background: "#ffd200", color: "#161a19", padding: "2px 22px", borderRadius: 12 }}>
              투표하기
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await loadImageFont() },
  );
}
