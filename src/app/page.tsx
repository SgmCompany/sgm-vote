import { CANDIDATES, TRIP } from "@/data/trip";
import VoteApp from "@/components/VoteApp";

export default function Page() {
  return (
    <main className="container">
      <header className="hero">
        <p className="eyebrow">SGM 계모임</p>
        <h1>❄️ {TRIP.title}</h1>
        <p className="dates">{TRIP.dates}</p>
        <ul className="facts">
          <li>곗돈 {TRIP.fund.toLocaleString("ko-KR")}원 · 예산은 {TRIP.headcountAssumed}명 기준 추정</li>
          <li>
            <b>A·B</b> 첫날 콘텐츠 후 후발대 저녁 합류, 또는 둘째 날 다 같이
          </li>
          <li>
            <b>B 전용</b> 후발대는 토요일 저녁 합류, 메인 콘텐츠는 일요일에 다 같이
          </li>
          <li>이동시간은 주말 혼잡 기준 추정치예요.</li>
        </ul>
      </header>
      <VoteApp
        candidates={CANDIDATES}
        members={[...TRIP.members]}
        maxPicks={TRIP.maxPicks}
        askAttendance={TRIP.askAttendance}
      />
    </main>
  );
}
