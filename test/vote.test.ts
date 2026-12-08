import { describe, expect, it } from "vitest";
import { summarize, validateVote, type Vote, type VoteRules } from "@/lib/vote";
import { MemoryVoteStore } from "@/lib/store";

const rules: VoteRules = {
  candidateIds: ["a", "b", "c"],
  members: [],
  maxPicks: 2,
  askAttendance: true,
};

const valid = { name: " 철수 ", picks: ["a"], attendance: "yes", canDrive: true };

describe("validateVote", () => {
  it("이름을 trim하고 정상 표를 통과시킨다", () => {
    expect(validateVote(valid, rules)).toEqual({
      ok: true,
      vote: { name: "철수", picks: ["a"], attendance: "yes", canDrive: true },
    });
  });

  it.each([
    ["객체가 아님", null],
    ["이름 없음", { ...valid, name: "  " }],
    ["이름 20자 초과", { ...valid, name: "가".repeat(21) }],
    ["선택도 의견 없음도 아님", { ...valid, picks: [] }],
    ["의견 없음인데 후보도 고름", { ...valid, noPreference: true }],
    ["picks가 배열 아님", { ...valid, picks: "a" }],
    ["최대 선택 초과", { ...valid, picks: ["a", "b", "c"] }],
    ["없는 후보", { ...valid, picks: ["z"] }],
    ["참석 여부 누락", { ...valid, attendance: undefined }],
  ])("%s이면 거절한다", (_, input) => {
    expect(validateVote(input, rules).ok).toBe(false);
  });

  it("의견 없음은 후보 없이 통과한다", () => {
    const r = validateVote({ ...valid, picks: [], noPreference: true }, rules);
    expect(r.ok && r.vote).toEqual({ name: "철수", picks: [], noPreference: true, attendance: "yes", canDrive: true });
  });

  it("중복 선택은 하나로 합쳐 최대 개수를 판단한다", () => {
    const r = validateVote({ ...valid, picks: ["a", "a", "b"] }, rules);
    expect(r.ok && r.vote.picks).toEqual(["a", "b"]);
  });

  it("멤버 명단이 있으면 명단 밖 이름을 거절한다", () => {
    const withMembers = { ...rules, members: ["영희"] };
    expect(validateVote(valid, withMembers).ok).toBe(false);
    expect(validateVote({ ...valid, name: "영희" }, withMembers).ok).toBe(true);
  });

  it("제한이 null이면 여러 곳을 고를 수 있다", () => {
    const r = validateVote({ ...valid, picks: ["a", "b", "c"] }, { ...rules, maxPicks: null });
    expect(r.ok && r.vote.picks).toHaveLength(3);
  });

  it("의견은 trim해서 저장하고, 비어 있으면 저장하지 않는다", () => {
    const r1 = validateVote({ ...valid, comment: "  온천 좋아요 " }, rules);
    expect(r1.ok && r1.vote.comment).toBe("온천 좋아요");
    const r2 = validateVote({ ...valid, comment: "   " }, rules);
    expect(r2.ok && "comment" in r2.vote).toBe(false);
  });

  it.each([
    ["200자 초과", "가".repeat(201)],
    ["문자열 아님", 123],
  ])("의견이 %s이면 거절한다", (_, comment) => {
    expect(validateVote({ ...valid, comment }, rules).ok).toBe(false);
  });

  it("참석 여부를 묻지 않으면 참석 필드를 저장하지 않는다", () => {
    const r = validateVote({ name: "철수", picks: ["a"] }, { ...rules, askAttendance: false });
    expect(r).toEqual({ ok: true, vote: { name: "철수", picks: ["a"] } });
  });
});

describe("summarize", () => {
  const vote = (name: string, picks: string[], attendance: Vote["attendance"], canDrive = false): Vote => ({
    name,
    picks,
    attendance,
    canDrive,
    updatedAt: "2026-12-07T00:00:00Z",
  });

  it("의견 없음은 후보 표에 들어가지 않고 따로 모은다", () => {
    const none: Vote = { ...vote("3", [], "yes"), noPreference: true };
    const s = summarize([vote("1", ["a"], "yes"), none], rules.candidateIds);
    expect(s.noPreference).toEqual(["3"]);
    expect(s.rows.reduce((n, r) => n + r.count, 0)).toBe(1);
    expect(s.totalVoters).toBe(2);
  });

  it("득표수 내림차순, 동률이면 후보 순서를 유지한다", () => {
    const s = summarize([vote("1", ["c", "b"], "yes"), vote("2", ["c"], "yes")], rules.candidateIds);
    expect(s.rows.map((r) => [r.id, r.count])).toEqual([
      ["c", 2],
      ["b", 1],
      ["a", 0],
    ]);
    expect(s.rows[0].voters).toEqual(["1", "2"]);
  });

  it("삭제된 후보에 대한 표는 무시한다", () => {
    const s = summarize([vote("1", ["gone", "a"], "yes")], rules.candidateIds);
    expect(s.rows.find((r) => r.id === "a")?.count).toBe(1);
    expect(s.rows).toHaveLength(3);
  });

  it("참석·미정 인원과 불참자를 제외한 차량 수를 센다", () => {
    const s = summarize(
      [vote("1", ["a"], "yes", true), vote("2", ["a"], "maybe", true), vote("3", ["a"], "no", true)],
      rules.candidateIds,
    );
    expect(s).toMatchObject({ totalVoters: 3, attending: 1, maybe: 1, drivers: 2 });
  });
});

describe("MemoryVoteStore", () => {
  it("같은 이름으로 다시 저장하면 덮어쓴다 (1인 1표)", async () => {
    const store = new MemoryVoteStore();
    await store.save(vote("철수", ["a"]));
    await store.save(vote("철수", ["b"]));
    const all = await store.list();
    expect(all).toHaveLength(1);
    expect(all[0].picks).toEqual(["b"]);
  });

  it("지우면 목록에서 빠지고, 다시 낼 수 있다", async () => {
    const store = new MemoryVoteStore();
    await store.save(vote("철수", ["a"]));
    await store.remove("철수");
    expect(await store.list()).toHaveLength(0);
    await store.save(vote("철수", ["c"]));
    expect((await store.list())[0].picks).toEqual(["c"]);
  });

  function vote(name: string, picks: string[]): Vote {
    return { name, picks, updatedAt: "2026-12-07T00:00:00Z" };
  }
});

import { formatDuration } from "@/lib/format";
import { CANDIDATES, TRIP, budgetTotal, perPersonBudget } from "@/data/trip";

describe("formatDuration", () => {
  it.each([
    ["1h10", "1시간 10분"],
    ["2h", "2시간"],
    ["3h40", "3시간 40분"],
    ["?", "?"],
  ])("%s → %s", (input, expected) => {
    expect(formatDuration(input)).toBe(expected);
  });
});

describe("trip data", () => {
  it("총액은 항목 합이고, 인당 예산은 10명 기준에 10%를 더해 반올림한다", () => {
    const gonjiam = { lodging: 50, content: 110, food: 70, transport: 9 };
    expect(budgetTotal(gonjiam)).toBe(239);
    expect(perPersonBudget(gonjiam)).toBe(26); // 239/10*1.1 = 26.29
    expect(perPersonBudget({ lodging: 50, content: 17, food: 70, transport: 10 })).toBe(16); // 16.17
  });

  it("모든 후보의 10% 여유 포함 총액이 곗돈 안에 든다", () => {
    for (const c of CANDIDATES) {
      expect(budgetTotal(c.budget) * TRIP.budgetMarkup * 10_000).toBeLessThan(TRIP.fund);
    }
  });

  it("모든 후보의 시간은 h 형식이고, 후보 id는 중복이 없다", () => {
    for (const c of CANDIDATES) {
      for (const t of [c.fromGwangmyeong, c.returnTrip]) {
        expect(t.best).toMatch(/^\d+h(\d+)?$/);
        expect(t.worst).toMatch(/^\d+h(\d+)?$/);
      }
    }
    expect(new Set(CANDIDATES.map((c) => c.id)).size).toBe(CANDIDATES.length);
  });

  it("B 전용이 아닌 후보만 A 동선을 가진다", () => {
    for (const c of CANDIDATES) expect(Boolean(c.planA)).toBe(c.mode === "AB");
  });
});

import { buildReport } from "@/lib/report";

describe("report", () => {
  const names = new Map([
    ["a", "이천"],
    ["b", "양평"],
  ]);
  const votes: Vote[] = [
    { name: "철수", picks: ["b", "a"], attendance: "yes", canDrive: true, comment: '좋아, "온천"', updatedAt: "2026-12-07T03:05:00Z" },
    { name: "영희", picks: [], noPreference: true, attendance: "maybe", updatedAt: "2026-12-07T03:06:00Z" },
  ];

  it("멤버 순서대로, 안 낸 사람도 포함한다", () => {
    const rows = buildReport(votes, ["영희", "민수", "철수"], names);
    expect(rows.map((r) => [r.name, r.voted, r.picks])).toEqual([
      ["영희", true, "의견 없음"],
      ["민수", false, ""],
      ["철수", true, "양평, 이천"],
    ]);
    expect(rows[2].votedAt).toContain("12:05"); // KST
  });
});

import { readFileSync } from "node:fs";
import { imageChars } from "@/lib/image-text";

describe("이미지 글꼴", () => {
  it("이미지에 나올 수 있는 글자가 모두 서브셋 목록에 있다", () => {
    const subset = new Set(readFileSync("src/app/fonts/DoHyeon-subset.chars.txt", "utf8"));
    const missing = [...imageChars()].filter((ch) => !subset.has(ch));
    expect(missing.join(""), "빠진 글자를 목록에 넣고 src/app/fonts/README.md대로 다시 만드세요").toBe("");
  });
});
