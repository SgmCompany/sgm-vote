import { ImageResponse } from "next/og";
import { CANDIDATES, TRIP } from "@/data/trip";
import { loadImageFont } from "@/lib/image-font";
import { getStore } from "@/lib/store";
import { summarize } from "@/lib/vote";

export const dynamic = "force-dynamic";

// 카톡방에 올리는 결과 이미지 (세로형). 문구는 src/lib/image-text.ts와 맞춰야 한다
const W = 1080;
const H = 1240;
const GREEN = "#00663f";
const LIGHT = "#9fcbb5";
const INK = "#161a19";
const MUTED = "#59625e";
const LINE = "#d5dbd8";

const kst = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function stamp(date: Date): string {
  const p = Object.fromEntries(kst.formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.month}월 ${p.day}일 ${p.hour}:${p.minute} 기준`;
}

export async function GET() {
  const votes = await getStore().list();
  const summary = summarize(votes, CANDIDATES.map((c) => c.id));
  const names = new Map(CANDIDATES.map((c) => [c.id, c.name]));
  const voted = new Set(votes.map((v) => v.name));
  const notVoted = TRIP.members.filter((m) => !voted.has(m));
  const max = Math.max(1, ...summary.rows.map((r) => r.count));
  const top = summary.rows[0]?.count ?? 0;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#fff", fontFamily: "DoHyeon", color: INK }}>
        <div style={{ display: "flex", padding: 32, background: GREEN }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              border: "6px solid #fff",
              borderRadius: 24,
              padding: "28px 40px",
              color: "#fff",
            }}
          >
            <div style={{ fontSize: 72, lineHeight: 1.1 }}>SGM 겨울여행 투표 결과</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 36 }}>
              <span>{stamp(new Date())}</span>
              <span>
                {TRIP.members.length}명 중 {summary.totalVoters}명 투표
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "28px 56px 0" }}>
          {summary.totalVoters === 0 ? (
            <div style={{ fontSize: 48, color: MUTED, marginTop: 40 }}>아직 아무도 안 냈어요</div>
          ) : (
            summary.rows.map((r) => {
              const lead = r.count > 0 && r.count === top;
              // 동점은 같은 순위, 0표는 순위 없음
              const rank = r.count > 0 ? summary.rows.filter((x) => x.count > r.count).length + 1 : null;
              return (
                <div
                  key={r.id}
                  style={{ display: "flex", alignItems: "center", height: 64, borderBottom: `2px solid ${LINE}`, fontSize: 36 }}
                >
                  <span style={{ width: 80, color: MUTED }}>{rank ? `${rank}위` : ""}</span>
                  <span style={{ width: 290, marginRight: 20, color: lead ? GREEN : INK }}>{names.get(r.id)}</span>
                  <div style={{ display: "flex", flex: 1, height: 26, background: "#f0f3f1", borderRadius: 4 }}>
                    <div style={{ width: `${(r.count / max) * 100}%`, background: lead ? GREEN : LIGHT, borderRadius: 4 }} />
                  </div>
                  <span style={{ display: "flex", justifyContent: "flex-end", width: 110, color: lead ? GREEN : INK }}>
                    {r.count}표
                  </span>
                </div>
              );
            })
          )}

          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontSize: 34, lineHeight: 1.45 }}>
            {summary.noPreference.length > 0 && (
              <div style={{ display: "flex" }}>
                <span style={{ width: 230, color: MUTED }}>의견 없음</span>
                <span style={{ flex: 1 }}>{summary.noPreference.join(", ")}</span>
              </div>
            )}
            <div style={{ display: "flex" }}>
              <span style={{ width: 230, color: MUTED }}>아직 안 낸 사람</span>
              <span style={{ flex: 1 }}>{notVoted.length ? notVoted.join(", ") : "모두 투표했어요"}</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "22px 56px",
            borderTop: `4px solid ${GREEN}`,
            fontSize: 32,
            color: MUTED,
          }}
        >
          <span>
            참석 {summary.attending}명, 미정 {summary.maybe}명, 차 {summary.drivers}대
          </span>
          <span style={{ color: GREEN }}>sgm-vote.vercel.app</span>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: await loadImageFont(),
      headers: { "Cache-Control": "no-store" },
    },
  );
}
