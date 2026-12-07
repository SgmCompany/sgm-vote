export type Attendance = "yes" | "maybe" | "no";

export interface Vote {
  name: string;
  picks: string[];
  /** 후보 선호 없음(어디든 OK). true면 picks는 비어 있다 */
  noPreference?: boolean;
  attendance?: Attendance;
  canDrive?: boolean;
  comment?: string;
  updatedAt: string;
}

export interface VoteRules {
  candidateIds: readonly string[];
  members: readonly string[];
  /** null이면 제한 없음 */
  maxPicks: number | null;
  askAttendance: boolean;
}

export type ValidationResult =
  | { ok: true; vote: Omit<Vote, "updatedAt"> }
  | { ok: false; error: string };

const NAME_MAX = 20;
export const COMMENT_MAX = 200;
const ATTENDANCE: readonly Attendance[] = ["yes", "maybe", "no"];

export function validateVote(input: unknown, rules: VoteRules): ValidationResult {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "잘못된 요청입니다." };
  }
  const body = input as Record<string, unknown>;

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return { ok: false, error: "이름을 입력해 주세요." };
  if (name.length > NAME_MAX) return { ok: false, error: `이름은 ${NAME_MAX}자 이내로 입력해 주세요.` };
  if (rules.members.length > 0 && !rules.members.includes(name)) {
    return { ok: false, error: "멤버 명단에 없는 이름입니다." };
  }

  if (!Array.isArray(body.picks) || body.picks.some((p) => typeof p !== "string")) {
    return { ok: false, error: "후보를 선택해 주세요." };
  }
  const picks = [...new Set(body.picks as string[])];
  const noPreference = body.noPreference === true;
  if (noPreference && picks.length > 0) {
    return { ok: false, error: "'의견 없음'과 후보를 함께 고를 수 없어요." };
  }
  if (!noPreference && picks.length === 0) {
    return { ok: false, error: "후보를 1곳 이상 고르거나 '의견 없음'을 선택해 주세요." };
  }
  if (rules.maxPicks !== null && picks.length > rules.maxPicks) {
    return { ok: false, error: `후보는 최대 ${rules.maxPicks}곳까지 고를 수 있어요.` };
  }
  if (picks.some((p) => !rules.candidateIds.includes(p))) {
    return { ok: false, error: "없는 후보가 포함되어 있습니다." };
  }

  if (body.comment !== undefined && typeof body.comment !== "string") {
    return { ok: false, error: "의견 형식이 올바르지 않습니다." };
  }
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (comment.length > COMMENT_MAX) {
    return { ok: false, error: `의견은 ${COMMENT_MAX}자 이내로 적어 주세요.` };
  }
  const extra = { ...(noPreference ? { noPreference } : {}), ...(comment ? { comment } : {}) };

  if (!rules.askAttendance) return { ok: true, vote: { name, picks, ...extra } };

  const attendance = body.attendance as Attendance;
  if (!ATTENDANCE.includes(attendance)) return { ok: false, error: "참석 여부를 선택해 주세요." };
  const canDrive = body.canDrive === true;

  return { ok: true, vote: { name, picks, attendance, canDrive, ...extra } };
}

export interface TallyRow {
  id: string;
  count: number;
  voters: string[];
}

export interface Summary {
  rows: TallyRow[];
  totalVoters: number;
  /** 의견 없음으로 낸 사람 */
  noPreference: string[];
  attending: number;
  maybe: number;
  drivers: number;
}

/** 후보 순서를 유지한 채 득표수 내림차순으로 정렬 */
export function summarize(votes: readonly Vote[], candidateIds: readonly string[]): Summary {
  const byId = new Map<string, TallyRow>(candidateIds.map((id) => [id, { id, count: 0, voters: [] }]));
  for (const v of votes) {
    for (const p of v.picks) {
      const row = byId.get(p);
      if (!row) continue; // 후보가 삭제된 뒤 남은 표는 무시
      row.count += 1;
      row.voters.push(v.name);
    }
  }
  const order = new Map(candidateIds.map((id, i) => [id, i]));
  const rows = [...byId.values()].sort((a, b) => b.count - a.count || order.get(a.id)! - order.get(b.id)!);

  return {
    rows,
    totalVoters: votes.length,
    noPreference: votes.filter((v) => v.noPreference).map((v) => v.name),
    attending: votes.filter((v) => v.attendance === "yes").length,
    maybe: votes.filter((v) => v.attendance === "maybe").length,
    drivers: votes.filter((v) => v.attendance !== "no" && v.canDrive).length,
  };
}
