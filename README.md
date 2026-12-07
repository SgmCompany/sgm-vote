# SGM 1박2일 겨울여행 투표

친구들에게 카톡으로 공유해서 여행지를 투표받는 모바일 웹. 로그인 없이 이름만으로 투표하고, 같은 이름으로 다시 내면 덮어써서 1인 1표를 유지한다.

## 스택

- Next.js 16 (App Router) + TypeScript
- Upstash Redis (Vercel Marketplace 무료 플랜) — 해시 하나(`sgm:2027-01:votes`)에 이름별로 저장
- Vercel Hobby 배포

## 설정 바꾸기

`src/data/trip.ts`

- `members`: 비워두면 이름 직접 입력, 채우면 드롭다운으로 제한 (명단 밖 이름은 서버에서 거절)
- `maxPicks`: 1인당 선택 가능한 후보 수 (`null`이면 제한 없음)
- `askAttendance`: 참석 여부·차량 제공 여부를 함께 받을지
- `CANDIDATES`: 후보지 목록

## 로컬 실행

```bash
npm install
npm run dev     # Redis 환경변수가 없으면 메모리 저장소로 동작
npm test
```

## 배포 (무료)

1. Vercel에서 이 저장소를 Import
2. 프로젝트 Storage 탭 → Marketplace → Upstash for Redis → Free 플랜으로 생성 후 프로젝트에 연결 (`KV_REST_API_URL`, `KV_REST_API_TOKEN` 자동 주입)
3. Redeploy

과금을 막으려면 Vercel·Upstash 어디에도 결제수단을 등록하지 않는다.
