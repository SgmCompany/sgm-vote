import { readFile } from "node:fs/promises";
import { join } from "node:path";

let cached: Promise<Buffer> | undefined;

/** 이미지용 도현체 서브셋. 글자 목록은 src/app/fonts/README.md 참고 */
export function loadImageFont() {
  cached ??= readFile(join(process.cwd(), "src/app/fonts/DoHyeon-subset.ttf"));
  return cached.then((data) => [{ name: "DoHyeon", data, style: "normal" as const, weight: 400 as const }]);
}
