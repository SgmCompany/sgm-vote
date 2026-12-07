"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { budgetTotal, perPersonBudget, type Candidate } from "@/data/trip";
import { formatDuration } from "@/lib/format";
import { COMMENT_MAX, type Attendance, type Summary, type Vote } from "@/lib/vote";

interface Props {
  candidates: Candidate[];
  members: string[];
  maxPicks: number | null;
  askAttendance: boolean;
}

interface Results {
  votes: Vote[];
  summary: Summary;
}

const NAME_KEY = "sgm-vote:name";
const ATTENDANCE_LABEL: Record<Attendance, string> = { yes: "참석", maybe: "미정", no: "불참" };

export default function VoteApp({ candidates, members, maxPicks, askAttendance }: Props) {
  const [name, setName] = useState("");
  const [picks, setPicks] = useState<string[]>([]);
  const [noPreference, setNoPreference] = useState(false);
  const [attendance, setAttendance] = useState<Attendance | "">("");
  const [canDrive, setCanDrive] = useState(false);
  const [comment, setComment] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [results, setResults] = useState<Results | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const byId = useMemo(() => new Map(candidates.map((c) => [c.id, c])), [candidates]);

  const load = useCallback(async () => {
    const res = await fetch("/api/votes", { cache: "no-store" });
    if (res.ok) setResults(await res.json());
    else setMessage({ kind: "error", text: "결과를 불러오지 못했어요. 잠시 후 새로고침해 주세요." });
  }, []);

  useEffect(() => {
    setName(localStorage.getItem(NAME_KEY) ?? "");
    load();
  }, [load]);

  // 이전에 낸 표가 있으면 불러와서 수정할 수 있게
  useEffect(() => {
    const mine = results?.votes.find((v) => v.name === name.trim());
    if (!mine) return;
    setPicks(mine.picks);
    setNoPreference(mine.noPreference ?? false);
    setAttendance(mine.attendance ?? "");
    setCanDrive(mine.canDrive ?? false);
    setComment(mine.comment ?? "");
  }, [name, results]);

  function togglePick(id: string) {
    setMessage(null);
    setNoPreference(false);
    setPicks((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (maxPicks !== null && prev.length >= maxPicks) {
        setMessage({ kind: "error", text: `최대 ${maxPicks}곳까지 고를 수 있어요.` });
        return prev;
      }
      return [...prev, id];
    });
  }

  function toggleNoPreference() {
    setMessage(null);
    setNoPreference((prev) => {
      if (!prev) setPicks([]);
      return !prev;
    });
  }

  async function submit() {
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, picks, noPreference, attendance, canDrive, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ kind: "error", text: data.error ?? "제출에 실패했어요." });
        return;
      }
      localStorage.setItem(NAME_KEY, name.trim());
      setMessage({ kind: "ok", text: "투표 완료! 다시 내면 수정돼요." });
      await load();
    } catch {
      setMessage({ kind: "error", text: "네트워크 오류가 발생했어요." });
    } finally {
      setSubmitting(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(location.href);
    setMessage({ kind: "ok", text: "링크를 복사했어요. 카톡에 붙여넣어 주세요!" });
  }

  const maxCount = Math.max(1, ...(results?.summary.rows.map((r) => r.count) ?? [0]));

  return (
    <>
      <section>
        <h2>후보지 {candidates.length}곳</h2>
        <p className="hint">카드를 눌러 선택하고, ▾로 동선을 볼 수 있어요. {maxPicks === null ? "여러 곳 선택 가능." : `최대 ${maxPicks}곳.`}</p>
        <ul className="cards">
          {candidates.map((c) => {
            const selected = picks.includes(c.id);
            return (
              <li key={c.id} className={`card ${selected ? "selected" : ""}`}>
                <button type="button" className="card-main" onClick={() => togglePick(c.id)} aria-pressed={selected}>
                  <div className="card-head">
                    <span className="check">{selected ? "✓" : ""}</span>
                    <strong>{c.name}</strong>
                    <span className="tag">{c.type}</span>
                    <span className={`tag ${c.mode === "B_ONLY" ? "warn" : "ok"}`}>
                      {c.mode === "B_ONLY" ? "B 전용" : "A·B"}
                    </span>
                  </div>
                  <p className="highlights">{c.highlights}</p>
                  <dl className="meta">
                    <div>
                      <dt>{c.fromGwangmyeong.to ? `광명→${c.fromGwangmyeong.to.replace("까지", "")}` : "광명→"}</dt>
                      <dd>
                        최선 {formatDuration(c.fromGwangmyeong.best)} · 최악 {formatDuration(c.fromGwangmyeong.worst)}
                      </dd>
                    </div>
                    <div>
                      <dt>귀경</dt>
                      <dd>
                        최선 {formatDuration(c.returnTrip.best)} · 최악 {formatDuration(c.returnTrip.worst)}
                      </dd>
                    </div>
                    <div>
                      <dt>인당</dt>
                      <dd>약 {perPersonBudget(c.budget)}만원</dd>
                    </div>
                  </dl>
                </button>
                <button
                  type="button"
                  className="toggle"
                  onClick={() => setOpen(open === c.id ? null : c.id)}
                  aria-expanded={open === c.id}
                >
                  {open === c.id ? "▴ 동선 닫기" : "▾ 동선 보기"}
                </button>
                {open === c.id && (
                  <div className="plans">
                    {c.planA && (
                      <p>
                        <b>A</b> {c.planA}
                      </p>
                    )}
                    <p>
                      <b>B</b> {c.planB}
                    </p>
                    <p className="budget">
                      10명 총 {budgetTotal(c.budget)}만 = 숙소 {c.budget.lodging} · 콘텐츠 {c.budget.content} · 식비{" "}
                      {c.budget.food} · 교통 {c.budget.transport}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
          <li className={`card none ${noPreference ? "selected" : ""}`}>
            <button type="button" className="card-main" onClick={toggleNoPreference} aria-pressed={noPreference}>
              <div className="card-head">
                <span className="check">{noPreference ? "✓" : ""}</span>
                <strong>의견 없음</strong>
              </div>
              <p className="highlights">어디든 좋아요. 다수결에 따를게요.</p>
            </button>
          </li>
        </ul>
      </section>

      <section className="form">
        <h2>투표하기</h2>
        <label className="field">
          <span>이름</span>
          {members.length > 0 ? (
            <select value={name} onChange={(e) => setName(e.target.value)}>
              <option value="">선택</option>
              {members.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          ) : (
            <input value={name} maxLength={20} placeholder="이름" onChange={(e) => setName(e.target.value)} />
          )}
        </label>

        {askAttendance && (
          <>
            <div className="field">
              <span>참석</span>
              <div className="segmented">
                {(Object.keys(ATTENDANCE_LABEL) as Attendance[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    className={attendance === a ? "active" : ""}
                    onClick={() => setAttendance(a)}
                  >
                    {ATTENDANCE_LABEL[a]}
                  </button>
                ))}
              </div>
            </div>
            <label className="checkbox">
              <input type="checkbox" checked={canDrive} onChange={(e) => setCanDrive(e.target.checked)} />
              차량 가져갈 수 있어요 (운전 가능)
            </label>
          </>
        )}

        <label className="field">
          <span>의견 (선택)</span>
          <textarea
            value={comment}
            maxLength={COMMENT_MAX}
            rows={3}
            placeholder="예: 온천이면 다 좋아요 / 일요일은 일찍 와야 해요"
            onChange={(e) => setComment(e.target.value)}
          />
        </label>

        <p className="picked">
          선택:{" "}
          {noPreference ? "의견 없음" : picks.length ? picks.map((p) => byId.get(p)?.name).join(", ") : "아직 없음"}
        </p>
        <button type="button" className="primary" onClick={submit} disabled={submitting}>
          {submitting ? "제출 중..." : "투표 제출"}
        </button>
        {message && <p className={`message ${message.kind}`}>{message.text}</p>}
      </section>

      <section>
        <div className="results-head">
          <h2>결과</h2>
          <button type="button" className="link" onClick={load}>
            새로고침
          </button>
        </div>
        {!results ? (
          <p className="hint">불러오는 중...</p>
        ) : (
          <>
            <p className="hint">
              {results.summary.totalVoters}명 투표
              {askAttendance &&
                ` · 참석 ${results.summary.attending} · 미정 ${results.summary.maybe} · 차량 ${results.summary.drivers}대`}
            </p>
            <ul className="bars">
              {results.summary.rows.map((r) => (
                <li key={r.id}>
                  <div className="bar-label">
                    <span>{byId.get(r.id)?.name}</span>
                    <span>{r.count}표</span>
                  </div>
                  <div className="bar">
                    <div style={{ width: `${(r.count / maxCount) * 100}%` }} />
                  </div>
                  {r.voters.length > 0 && <p className="voters">{r.voters.join(", ")}</p>}
                </li>
              ))}
            </ul>
            {results.summary.noPreference.length > 0 && (
              <p className="voters">
                의견 없음 {results.summary.noPreference.length}명: {results.summary.noPreference.join(", ")}
              </p>
            )}
            {results.votes.some((v) => v.comment) && (
              <>
                <h3 className="sub">의견</h3>
                <ul className="comments">
                  {results.votes
                    .filter((v) => v.comment)
                    .map((v) => (
                      <li key={v.name}>
                        <b>{v.name}</b> {v.comment}
                      </li>
                    ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>

      <button type="button" className="share" onClick={copyLink}>
        🔗 링크 복사해서 카톡에 공유
      </button>
    </>
  );
}
