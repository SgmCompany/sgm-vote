import type { Metadata } from "next";
import { CANDIDATES, TRIP } from "@/data/trip";
import { buildReport } from "@/lib/report";
import { getStore } from "@/lib/store";
import { summarize } from "@/lib/vote";
import ShareImageButton from "@/components/ShareImageButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "SGM 투표 결과표", robots: { index: false } };

export default async function ResultsPage() {
  const votes = await getStore().list();
  const names = new Map(CANDIDATES.map((c) => [c.id, c.name]));
  const rows = buildReport(votes, TRIP.members, names);
  const summary = summarize(votes, CANDIDATES.map((c) => c.id));
  const notVoted = rows.filter((r) => !r.voted).map((r) => r.name);

  return (
    <main className="page report">
      <h1>투표 결과표</h1>
      <p className="hint">
        {TRIP.members.length}명 중 {summary.totalVoters}명이 냈어요. 참석 {summary.attending}명, 미정 {summary.maybe}명, 차{" "}
        {summary.drivers}대.
        {notVoted.length > 0 && ` 아직 안 낸 사람: ${notVoted.join(", ")}.`}
      </p>
      <div className="report-actions">
        <ShareImageButton />
        <a href="/">투표 페이지로</a>
      </div>

      <h2>후보별</h2>
      <div className="scroll">
        <table className="grid">
          <thead>
            <tr>
              <th>후보</th>
              <th className="num">표</th>
              <th>고른 사람</th>
            </tr>
          </thead>
          <tbody>
            {summary.rows.map((r) => (
              <tr key={r.id}>
                <td>{names.get(r.id)}</td>
                <td className="num">{r.count}</td>
                <td>{r.voters.join(", ")}</td>
              </tr>
            ))}
            {summary.noPreference.length > 0 && (
              <tr>
                <td>의견 없음</td>
                <td className="num">{summary.noPreference.length}</td>
                <td>{summary.noPreference.join(", ")}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>사람별</h2>
      <div className="scroll">
        <table className="grid">
          <thead>
            <tr>
              <th>이름</th>
              <th>참석</th>
              <th>차</th>
              <th>고른 곳</th>
              <th>하고 싶은 말</th>
              <th>낸 시각</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className={r.voted ? "" : "empty"}>
                <td>{r.name}</td>
                <td>{r.voted ? r.attendance : "미투표"}</td>
                <td>{r.car}</td>
                <td>{r.picks}</td>
                <td>{r.comment}</td>
                <td className="nowrap">{r.votedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
