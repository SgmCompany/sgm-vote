# 글꼴

`DoHyeon-og.ttf`는 카톡 미리보기 이미지(`opengraph-image.tsx`)에 쓰는 글자만 남긴 도현체입니다.
도현체는 SIL Open Font License 1.1 글꼴입니다 (https://fonts.google.com/specimen/Do+Hyeon).

미리보기 문구를 바꾸면 새 글자를 넣어 다시 만드세요.

```sh
pip install fonttools
curl -sSLo DoHyeon.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/dohyeon/DoHyeon-Regular.ttf
pyftsubset DoHyeon.ttf --output-file=src/app/fonts/DoHyeon-og.ttf \
  --text="SGM 겨울여행어디로갈까2027년1월16일토~17일요곗돈후보11곳중에골라주세요투표하기·,.0123456789"
```
