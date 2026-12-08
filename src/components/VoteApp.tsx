"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { budgetTotal, perPersonBudget, type Candidate } from "@/data/trip";
import { formatDuration } from "@/lib/format";
import ShareImageButton from "@/components/ShareImageButton";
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

function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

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
  const [busy, setBusy] = useState(false);

  const byId = useMemo(() => new Map(candidates.map((c) => [c.id, c])), [candidates]);
  const mine = results?.votes.find((v) => v.name === name.trim());

  const load = useCallback(async () => {
    const res = await fetch("/api/votes", { cache: "no-store" });
    if (res.ok) setResults(await res.json());
    else setMessage({ kind: "error", text: "결과를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요." });
  }, []);

  useEffect(() => {
    setName(localStorage.getItem(NAME_KEY) ?? "");
    load();
  }, [load]);

  // 이름을 고르면 그 사람이 이전에 낸 표를 불러와 고칠 수 있게 한다
  useEffect(() => {
    if (!mine) return;
    setPicks(mine.picks);
    setNoPreference(mine.noPreference ?? false);
    setAttendance(mine.attendance ?? "");
    setCanDrive(mine.canDrive ?? false);
    setComment(mine.comment ?? "");
  }, [mine]);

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

  function resetForm() {
    setPicks([]);
    setNoPreference(false);
    setAttendance("");
    setCanDrive(false);
    setComment("");
  }

  async function submit() {
    const revote = Boolean(mine);
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, picks, noPreference, attendance, canDrive, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ kind: "error", text: data.error ?? "표를 내지 못했어요." });
        return;
      }
      localStorage.setItem(NAME_KEY, name.trim());
      setMessage({ kind: "ok", text: revote ? "표를 고쳐 냈어요." : "표를 냈어요. 언제든 다시 고칠 수 있어요." });
      await load();
    } catch {
      setMessage({ kind: "error", text: "인터넷 연결을 확인하고 다시 내 주세요." });
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    if (!mine) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/votes?name=${encodeURIComponent(mine.name)}`, { method: "DELETE" });
      if (!res.ok) {
        setMessage({ kind: "error", text: "표를 지우지 못했어요." });
        return;
      }
      resetForm();
      setMessage({ kind: "ok", text: `${mine.name}님의 표를 지웠어요. 새로 고르고 다시 내면 돼요.` });
      await load();
    } catch {
      setMessage({ kind: "error", text: "인터넷 연결을 확인하고 다시 해 주세요." });
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(location.href);
    setMessage({ kind: "ok", text: "링크를 복사했어요. 카톡방에 붙여 넣으면 돼요." });
  }

  const maxCount = Math.max(1, ...(results?.summary.rows.map((r) => r.count) ?? [0]));
  const picked = noPreference ? "의견 없음" : picks.map((p) => byId.get(p)?.name).join(", ");

  return (
    <>
      <section>
        <h2>후보 {candidates.length}곳</h2>
        <p className="hint">
          {maxPicks === null ? "여러 곳을 골라도 돼요." : `최대 ${maxPicks}곳까지 고를 수 있어요.`} 표지판을 누르면
          골라져요.
        </p>
        <ul className="cards">
          {candidates.map((c) => {
            const selected = picks.includes(c.id);
            const from = c.fromGwangmyeong;
            return (
              <li key={c.id} className={`card${selected ? " selected" : ""}`}>
                <button type="button" className="card-main" onClick={() => togglePick(c.id)} aria-pressed={selected}>
                  <span className="card-top">
                    <span className="box" aria-hidden="true" />
                    <span className="place">{c.name}</span>
                    <span className="price">
                      {perPersonBudget(c.budget)}만<small>인당</small>
                    </span>
                  </span>
                  <span className="kind">
                    {c.type}
                    <em className={c.mode === "B_ONLY" ? "late" : ""}>
                      {c.mode === "B_ONLY" ? "둘째 날만" : "첫날·둘째 날"}
                    </em>
                  </span>
                  <span className="highlights">{c.highlights}</span>
                  <span className="times">
                    <span>광명에서 {from.to ? from.to.replace("까지", "") + "까지" : ""}</span>
                    <span>
                      최선 {formatDuration(from.best)}, 최악 {formatDuration(from.worst)}
                    </span>
                    <span>일요일 귀경</span>
                    <span>
                      최선 {formatDuration(c.returnTrip.best)}, 최악 {formatDuration(c.returnTrip.worst)}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="toggle"
                  onClick={() => setOpen(open === c.id ? null : c.id)}
                  aria-expanded={open === c.id}
                >
                  {open === c.id ? "동선과 예산 접기" : "동선과 예산 보기"}
                </button>
                {open === c.id && (
                  <div className="plans">
                    {c.planA && (
                      <p>
                        <b>첫날 안</b>
                        {c.planA}
                      </p>
                    )}
                    <p>
                      <b>둘째 날 안</b>
                      {c.planB}
                    </p>
                    <table className="budget">
                      <tbody>
                        <tr>
                          <th>숙소</th>
                          <td>{c.budget.lodging}만</td>
                          <th>콘텐츠</th>
                          <td>{c.budget.content}만</td>
                        </tr>
                        <tr>
                          <th>식비</th>
                          <td>{c.budget.food}만</td>
                          <th>교통</th>
                          <td>{c.budget.transport}만</td>
                        </tr>
                        <tr>
                          <th colSpan={3}>10명 합계</th>
                          <td>{budgetTotal(c.budget)}만</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </li>
            );
          })}
          <li className={`card none${noPreference ? " selected" : ""}`}>
            <button type="button" className="card-main" onClick={toggleNoPreference} aria-pressed={noPreference}>
              <span className="card-top">
                <span className="box" aria-hidden="true" />
                <span className="place">의견 없음</span>
              </span>
              <span className="highlights">어디든 좋아요. 정해지는 곳으로 갈게요.</span>
            </button>
          </li>
        </ul>
      </section>

      <section className="form">
        <h2>{mine ? "표 고치기" : "투표하기"}</h2>
        <label className="field">
          <span>이름</span>
          {members.length > 0 ? (
            <select id="name" value={name} onChange={(e) => setName(e.target.value)}>
              <option value="">이름을 골라 주세요</option>
              {members.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          ) : (
            <input id="name" value={name} maxLength={20} placeholder="이름" onChange={(e) => setName(e.target.value)} />
          )}
        </label>

        {mine && (
          <div className="mine">
            <p>
              {mine.name}님은 {formatTime(mine.updatedAt)}에 냈어요. 아래를 고쳐서 다시 내면 바뀌어요.
            </p>
            <button type="button" className="link danger" onClick={withdraw} disabled={busy}>
              내 표 지우기
            </button>
          </div>
        )}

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
              <input id="canDrive" type="checkbox" checked={canDrive} onChange={(e) => setCanDrive(e.target.checked)} />
              차를 가져갈 수 있어요
            </label>
          </>
        )}

        <label className="field">
          <span>하고 싶은 말 (안 써도 돼요)</span>
          <textarea
            id="comment"
            value={comment}
            maxLength={COMMENT_MAX}
            rows={3}
            placeholder="온천이면 다 좋아요, 일요일은 일찍 와야 해요"
            onChange={(e) => setComment(e.target.value)}
          />
        </label>

        <p className="picked">{picked ? `고른 곳: ${picked}` : "아직 고른 곳이 없어요."}</p>
        <button type="button" className="primary" onClick={submit} disabled={busy}>
          {busy ? "보내는 중" : mine ? "고쳐서 다시 내기" : "표 내기"}
        </button>
        {message && <p className={`message ${message.kind}`}>{message.text}</p>}
      </section>

      <section>
        <div className="results-head">
          <h2>지금까지 결과</h2>
          <span className="results-links">
            <a className="link" href="/results">
              표로 보기
            </a>
            <button type="button" className="link" onClick={load}>
              새로고침
            </button>
          </span>
        </div>
        {!results ? (
          <p className="hint">불러오는 중</p>
        ) : (
          <>
            <p className="hint">
              {results.summary.totalVoters}명이 냈어요.
              {askAttendance &&
                ` 참석 ${results.summary.attending}명, 미정 ${results.summary.maybe}명, 차 ${results.summary.drivers}대.`}
            </p>
            <ol className="bars">
              {results.summary.rows.map((r, i) => (
                <li key={r.id} className={i === 0 && r.count > 0 ? "lead" : ""}>
                  <span className="bar-name">{byId.get(r.id)?.name}</span>
                  <span className="bar">
                    <span style={{ width: `${(r.count / maxCount) * 100}%` }} />
                  </span>
                  <span className="bar-count">{r.count}표</span>
                  {r.voters.length > 0 && <span className="voters">{r.voters.join(", ")}</span>}
                </li>
              ))}
            </ol>
            {results.summary.noPreference.length > 0 && (
              <p className="none-line">
                의견 없음 {results.summary.noPreference.length}명: {results.summary.noPreference.join(", ")}
              </p>
            )}
            <ShareImageButton refreshKey={results.votes.map((v) => v.updatedAt).join()} />
            {results.votes.some((v) => v.comment) && (
              <>
                <h3 className="sub">하고 싶은 말</h3>
                <ul className="comments">
                  {results.votes
                    .filter((v) => v.comment)
                    .map((v) => (
                      <li key={v.name}>
                        <b>{v.name}</b>
                        {v.comment}
                      </li>
                    ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>

      <button type="button" className="share" onClick={copyLink}>
        링크 복사해서 카톡방에 올리기
      </button>
    </>
  );
}
