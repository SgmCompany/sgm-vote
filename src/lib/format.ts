/** "1h10" → "1시간 10분", "2h" → "2시간" */
export function formatDuration(value: string): string {
  const m = /^(\d+)h(\d+)?$/.exec(value);
  if (!m) return value;
  const [, h, min] = m;
  return min ? `${h}시간 ${Number(min)}분` : `${h}시간`;
}
