import { NextResponse } from "next/server";
import { CANDIDATES, TRIP } from "@/data/trip";
import { getStore } from "@/lib/store";
import { summarize, validateVote, type VoteRules } from "@/lib/vote";

export const dynamic = "force-dynamic";

const candidateIds = CANDIDATES.map((c) => c.id);
const rules: VoteRules = {
  candidateIds,
  members: TRIP.members,
  maxPicks: TRIP.maxPicks,
  askAttendance: TRIP.askAttendance,
};

export async function GET() {
  const votes = await getStore().list();
  votes.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  return NextResponse.json({ votes, summary: summarize(votes, candidateIds) });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const result = validateVote(body, rules);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  await getStore().save({ ...result.vote, updatedAt: new Date().toISOString() });
  return NextResponse.json({ ok: true });
}

/** 본인 표 지우기. 이름 명단 안의 이름만 받는다 */
export async function DELETE(request: Request) {
  const name = new URL(request.url).searchParams.get("name")?.trim() ?? "";
  if (!TRIP.members.includes(name)) {
    return NextResponse.json({ error: "멤버 명단에 없는 이름입니다." }, { status: 400 });
  }
  await getStore().remove(name);
  return NextResponse.json({ ok: true });
}
