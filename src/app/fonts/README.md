# 글꼴

`DoHyeon-subset.ttf`는 서버에서 그리는 이미지(카톡 미리보기 `opengraph-image.tsx`, 결과 이미지 `results/image`)에
쓰는 글자만 남긴 도현체입니다. 도현체는 SIL Open Font License 1.1 글꼴입니다 (https://fonts.google.com/specimen/Do+Hyeon).

남긴 글자 목록은 `DoHyeon-subset.chars.txt`입니다. 멤버 이름, 후보 이름, `src/lib/image-text.ts`의 문구를 바꿨는데
빠진 글자가 있으면 `npm test`가 그 글자를 알려 줍니다. 목록에 추가하고 다시 만드세요.

```sh
pip install fonttools
curl -sSLo /tmp/DoHyeon.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/dohyeon/DoHyeon-Regular.ttf
pyftsubset /tmp/DoHyeon.ttf --text-file=src/app/fonts/DoHyeon-subset.chars.txt \
  --output-file=src/app/fonts/DoHyeon-subset.ttf
```
