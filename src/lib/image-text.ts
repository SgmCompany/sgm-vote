import { CANDIDATES, TRIP } from "@/data/trip";

/**
 * 서버에서 그리는 이미지(카톡 미리보기, 결과 이미지)의 고정 문구.
 * 바꾸면 글꼴 서브셋을 다시 만들어야 한다 (src/app/fonts/README.md). 테스트가 빠진 글자를 잡아낸다.
 */
export const IMAGE_LABELS = [
  "2027년 1월 16일 토 ~ 17일",
  "SGM 겨울여행",
  "어디로 갈까",
  "곳 중에 골라 주세요",
  "후보",
  "투표하기",
  "SGM 겨울여행 투표 결과",
  "월 일 기준",
  "명 중 명 투표",
  "참석 명, 미정 명, 차 대",
  "표",
  "위",
  "의견 없음",
  "아직 안 낸 사람",
  "모두 투표했어요",
  "아직 아무도 안 냈어요",
] as const;

/** 이미지에 나올 수 있는 모든 글자: 고정 문구 + 멤버 이름 + 후보 이름 + ASCII */
export function imageChars(): string {
  const text = [
    ...IMAGE_LABELS,
    ...TRIP.members,
    ...CANDIDATES.map((c) => c.name),
  ].join("");
  const ascii = Array.from({ length: 0x7f - 0x20 }, (_, i) => String.fromCharCode(0x20 + i)).join("");
  return [...new Set(text + ascii)].sort().join("");
}
