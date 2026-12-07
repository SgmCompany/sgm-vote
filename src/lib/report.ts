import type { Attendance, Vote } from "./vote";

const ATTENDANCE: Record<Attendance, string> = { yes: "참석", maybe: "미정", no: "불참" };

export interface ReportRow {
  name: string;
  voted: boolean;
  attendance: string;
  car: string;
  picks: string;
  comment: string;
  votedAt: string;
}

const kst = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** 멤버 순서대로 한 줄씩. 아직 안 낸 사람도 빈 줄로 넣는다 */
export function buildReport(
  votes: readonly Vote[],
  members: readonly string[],
  candidateNames: ReadonlyMap<string, string>,
): ReportRow[] {
  const byName = new Map(votes.map((v) => [v.name, v]));
  const names = [...members, ...votes.map((v) => v.name).filter((n) => !members.includes(n))];
  return names.map((name) => {
    const v = byName.get(name);
    if (!v) return { name, voted: false, attendance: "", car: "", picks: "", comment: "", votedAt: "" };
    return {
      name,
      voted: true,
      attendance: v.attendance ? ATTENDANCE[v.attendance] : "",
      car: v.canDrive ? "가능" : "",
      picks: v.noPreference ? "의견 없음" : v.picks.map((p) => candidateNames.get(p) ?? p).join(", "),
      comment: v.comment ?? "",
      votedAt: kst.format(new Date(v.updatedAt)),
    };
  });
}
