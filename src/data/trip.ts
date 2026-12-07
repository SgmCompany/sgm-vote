export type Mode = "AB" | "B_ONLY";

/** 주말 혼잡 기준 추정 소요시간. best=한산할 때, worst=정체 심할 때 */
export interface TravelTime {
  best: string;
  worst: string;
  /** 목적지가 아닌 숙소 기준일 때 표시 (예: "춘천까지") */
  to?: string;
}

export interface Budget {
  /** 10명 숙박 1박 (펜션 단체실·민박급, 30~50만 범위의 중간값) */
  lodging: number;
  /** 메인 콘텐츠 10명분 (입장·체험·장비) */
  content: number;
  /** 바베큐 장보기·주류 + 외식 */
  food: number;
  /** 차량 4대 유류비·통행료 */
  transport: number;
}

export interface Candidate {
  id: string;
  name: string;
  type: string;
  highlights: string;
  /** 후발대 광명 출발, 토요일 오후 */
  fromGwangmyeong: TravelTime;
  /** 일요일 오후 귀경 */
  returnTrip: TravelTime;
  mode: Mode;
  /** 10명 기준 항목별 금액(만원). 예비비는 따로 두지 않고 인당 금액에 10%를 더한다 */
  budget: Budget;
  planA?: string;
  planB: string;
}

export const TRIP = {
  title: "SGM 1박2일 겨울여행",
  dates: "2027.01.16(토) ~ 01.17(일)",
  fund: 3_652_805,
  headcountAssumed: 10,
  /** 인당 예산 여유분 (10% 상향) */
  budgetMarkup: 1.1,
  /** 비어 있으면 이름 직접 입력, 채우면 드롭다운으로 제한 */
  members: ["김성민", "김장훈", "김홍규", "나태웅", "박준현", "배규환", "소천호", "양보근", "홍주원", "최용권"] as string[],
  /** null이면 선택 개수 제한 없음 */
  maxPicks: null as number | null,
  askAttendance: true,
} as const;

export const CANDIDATES: Candidate[] = [
  {
    id: "icheon",
    name: "이천",
    type: "온천·찜질",
    highlights: "테르메덴 온천·찜질",
    fromGwangmyeong: { best: "1h10", worst: "1h40" },
    returnTrip: { best: "1h20", worst: "2h" },
    mode: "AB",
    budget: { lodging: 40, content: 30, food: 70, transport: 11 },
    planA: "토 테르메덴(후발대 직행 합류) → 바베큐",
    planB: "토 휴식 → 바베큐 / 일 테르메덴",
  },
  {
    id: "asan",
    name: "아산",
    type: "온천·찜질",
    highlights: "파라다이스 스파도고",
    fromGwangmyeong: { best: "1h10", worst: "1h30" },
    returnTrip: { best: "1h40", worst: "2h30" },
    mode: "AB",
    budget: { lodging: 40, content: 40, food: 70, transport: 14 },
    planA: "토 스파도고(후발대 16시 합류) → 바베큐",
    planB: "토 휴식 → 바베큐 / 일 스파도고",
  },
  {
    id: "deoksan",
    name: "덕산 + 청양",
    type: "온천 + 축제",
    highlights: "스플라스 리솜 온천, 청양 얼음분수축제, 예당호 출렁다리",
    fromGwangmyeong: { best: "1h30", worst: "1h50" },
    returnTrip: { best: "1h50", worst: "2h30" },
    mode: "AB",
    budget: { lodging: 40, content: 59, food: 70, transport: 22 },
    planA: "토 청양 얼음분수축제 → 덕산 스파(후발대 합류) / 일 예당호",
    planB: "토 덕산 스파 → 저녁 / 일 청양 얼음분수축제",
  },
  {
    id: "gonjiam",
    name: "곤지암",
    type: "스키",
    highlights: "곤지암 스키·보드",
    fromGwangmyeong: { best: "1h", worst: "1h30" },
    returnTrip: { best: "1h", worst: "1h30" },
    mode: "AB",
    budget: { lodging: 40, content: 110, food: 70, transport: 9 },
    planA: "토 10~14시 스키 → 후발대 합류 → 저녁",
    planB: "토 휴식 → 저녁 / 일 09~13시 전원 스키",
  },
  {
    id: "yangpyeong",
    name: "양평",
    type: "축제",
    highlights: "빙송어축제(빙어 뜰채·송어 맨손잡기·낚시·썰매)",
    fromGwangmyeong: { best: "1h40", worst: "2h10" },
    returnTrip: { best: "1h30", worst: "2h10" },
    mode: "AB",
    budget: { lodging: 40, content: 17, food: 70, transport: 10 },
    planA: "토 10~14시 빙어·송어 체험 → 두물머리 → 바베큐",
    planB: "토 휴식 → 바베큐 / 일 10~13시 축제",
  },
  {
    id: "pocheon",
    name: "포천",
    type: "축제 + 트레킹 + 온천",
    highlights: "산정호수 썰매축제·둘레길, 비둘기낭폭포, 온천",
    fromGwangmyeong: { best: "2h", worst: "2h20" },
    returnTrip: { best: "2h", worst: "2h40" },
    mode: "AB",
    budget: { lodging: 40, content: 30, food: 70, transport: 13 },
    planA: "토 산정호수 → 비둘기낭 → 온천 → 바베큐",
    planB: "토 온천 → 바베큐 / 일 산정호수",
  },
  {
    id: "wonju",
    name: "원주",
    type: "트레킹·경관",
    highlights: "소금산 출렁다리·울렁다리·케이블카, 뮤지엄산",
    fromGwangmyeong: { best: "1h50", worst: "2h30" },
    returnTrip: { best: "2h", worst: "2h40" },
    mode: "AB",
    budget: { lodging: 40, content: 30, food: 70, transport: 19 },
    planA: "토 소금산 → 뮤지엄산 → 바베큐",
    planB: "토 휴식 → 바베큐 / 일 소금산",
  },
  {
    id: "hongcheon",
    name: "홍천",
    type: "축제",
    highlights: "홍천강 꽁꽁축제(인삼송어 얼음낚시·맨손잡기)",
    fromGwangmyeong: { best: "2h20", worst: "2h50" },
    returnTrip: { best: "2h30", worst: "3h20" },
    mode: "B_ONLY",
    budget: { lodging: 40, content: 45, food: 55, transport: 21 },
    planB: "토 휴식 → 바베큐 / 일 09~12시 얼음낚시 → 송어 점심",
  },
  {
    id: "cheorwon",
    name: "철원",
    type: "트레킹·경관",
    highlights: "한탄강 주상절리길, 물윗길 얼음트레킹축제",
    fromGwangmyeong: { best: "2h20", worst: "2h50" },
    returnTrip: { best: "2h20", worst: "3h" },
    mode: "B_ONLY",
    budget: { lodging: 40, content: 20, food: 70, transport: 18 },
    planB: "토 휴식 → 바베큐 / 일 주상절리길 → 물윗길",
  },
  {
    id: "hwacheon",
    name: "화천 (숙소 춘천)",
    type: "축제",
    highlights: "산천어축제 얼음낚시·맨손잡기 (1/9~31)",
    fromGwangmyeong: { best: "2h", worst: "2h30", to: "춘천까지" },
    returnTrip: { best: "3h", worst: "3h40" },
    mode: "B_ONLY",
    budget: { lodging: 40, content: 28, food: 55, transport: 20 },
    planB: "토 춘천 숙소 / 일 화천 얼음낚시 → 산천어 구이",
  },
  {
    id: "inje",
    name: "인제 (숙소 홍천)",
    type: "트레킹·경관",
    highlights: "원대리 자작나무숲 설경 (아이젠 필수)",
    fromGwangmyeong: { best: "2h20", worst: "2h50", to: "홍천까지" },
    returnTrip: { best: "3h", worst: "4h" },
    mode: "B_ONLY",
    budget: { lodging: 40, content: 5, food: 70, transport: 30 },
    planB: "토 홍천 숙소 / 일 자작나무숲",
  },
];

/** 10명 기준 총액(만원) */
export function budgetTotal(b: Budget): number {
  return b.lodging + b.content + b.food + b.transport;
}

/** 인당 예산(만원): 총액 ÷ 기준 인원 × 여유분(10%), 반올림 */
export function perPersonBudget(b: Budget): number {
  return Math.round((budgetTotal(b) / TRIP.headcountAssumed) * TRIP.budgetMarkup);
}
