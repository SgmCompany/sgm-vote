import { CANDIDATES, TRIP } from "@/data/trip";
import VoteApp from "@/components/VoteApp";

const fund = TRIP.fund.toLocaleString("ko-KR");

export default function Page() {
  return (
    <main>
      <header className="sign-band">
        <div className="sign">
          <p className="sign-dates">2027년 1월 16일 토요일부터 17일 일요일까지</p>
          <h1>
            SGM 겨울여행
            <br />
            어디로 갈까
          </h1>
          <p className="sign-fund">
            곗돈 {fund}원 <span>{TRIP.headcountAssumed}명</span>
          </p>
        </div>
      </header>

      <div className="page">
        <section className="guide">
          <p>
            가고 싶은 곳을 모두 고르고 이름을 골라 내면 돼요. 같은 이름으로 다시 내면 앞의 표를 고쳐 쓰고, 지울 수도
            있어요.
          </p>
          <dl>
            <div>
              <dt>첫날·둘째 날</dt>
              <dd>첫날 놀다가 후발대가 저녁에 합류해도 되고, 둘째 날 다 같이 놀아도 되는 곳</dd>
            </div>
            <div>
              <dt>둘째 날만</dt>
              <dd>멀어서 후발대는 토요일 밤에 숙소로 오고, 일요일에 다 같이 노는 곳</dd>
            </div>
            <div>
              <dt>이동시간</dt>
              <dd>주말 기준 추정치. 최선은 안 막힐 때, 최악은 많이 막힐 때</dd>
            </div>
            <div>
              <dt>인당 예산</dt>
              <dd>숙소·콘텐츠·식비·교통을 10명으로 나누고 10% 여유를 더한 값</dd>
            </div>
          </dl>
        </section>

        <VoteApp
          candidates={CANDIDATES}
          members={[...TRIP.members]}
          maxPicks={TRIP.maxPicks}
          askAttendance={TRIP.askAttendance}
        />
      </div>
    </main>
  );
}
