# 틀어도 돼요?

**금요일 밤 부모님 거실 TV 앞, AI가 추천한 영화의 재생을 누르기 10초 전. 추천 글을 붙여 넣으면 영상물등급위원회 내용정보로 "상영 허가 / 상영 불가"를 찍어 주고, 대신 틀 작품을 골라 주고, 보다가 민망해지면 폰을 뒤집어 초인종을 울립니다.**

바로 열기: https://marimoisddong.github.io/play-ok/ (GenRank 2027 개발 트랙, 참가번호 0170). 썸남·썸녀와 자취방에서 틀기 1분 전, 조카가 소파에 올라앉은 순간, 혼자 이불 덮은 밤 12시에도 기준을 바꿔 씁니다.

## 실행 순서

```bash
npm install && npm test && npm run build     # Node 20 이상, 의존성 0개. dist/ 에 정적 HTML 생성
GENRANK_API_KEY=발급받은_키 node scripts/fetch-genrank.mjs   # 새 주 순위와 답변 받기
npm start                                    # http://localhost:4174
```

## 호출하는 GenRank.com API (`https://www.genrank.com/api/v2`, `Authorization: Bearer $GENRANK_API_KEY`)

| 경로 | 파라미터 | 쓰는 곳 |
|---|---|---|
| `GET /categories/{key}/rankings` | `key` = `content-film`, `content-film-korean`, `content-film-japanese`, `content-film-hollywood`, `content-film-european`, `content-film-animated`, `content-tv-anime`, `limit=50` | 민망 지수 순위, 새로 뜬 작품, 대신 볼 작품 |
| `GET /questions/{slug}/results` | 상황을 물은 질문 7개(`data/questions.json`), `language=ko` | AI가 실제로 추천한 작품 판정, 등급을 안 적은 비율 |

## 휴대폰 화면: 모든 스타일은 [`src/style.css`](src/style.css) 한 파일, 390px 기준

어두운 바탕 `#0d0f14`는 불 끈 거실, 종이색 `#f6f3ea`는 켜진 스크린(입력칸과 판정에만)입니다. 제목 28px, 소제목 24px, 본문 16px(줄 높이 25.6px), 보조 14px, 누르는 곳 56px, 좌우 여백 16px(`@media (max-width:640px)`)입니다. 390×844에서 붙여 넣기 칸은 위에서 235px, 판정하기는 452~508px에 있어 스크롤 없이 한 화면에서 끝나고, 빨강·초록·호박색은 판정에만 씁니다.

| 첫 화면 | 결과와 다음 할 일 | 폰 뒤집기 탈출 | 티켓 1080×1350 |
|---|---|---|---|
| ![불 끈 거실에 켜진 종이색 스크린. 한 줄 설명, 붙여 넣기 칸, 부모님·썸남썸녀·조카·혼자 밤에 단추 네 개, 판정하기가 한 화면에 들어온다](docs/screenshots/01-home-390x844.png) | ![5편 중 1편 상영 불가 도장, 거실 민망 지수 87, 그 아래 대신 틀 작품 세 편을 고르는 단추와 국제시장 틀고 폰 뒤집기 대기, 볼 곳 찾기, 이거 보자고 보내기 단추](docs/screenshots/09-next-390x844.png) | ![대기 중인 검은 화면, 뒤집으면 뜨는 띵동, 다시 들면 보이는 오늘 같이 볼 작품 목록과 거실 TV 전원 화면](docs/screenshots/08-escape-390x844.png) | ![AI가 부모님 앞에서 기생충 틀라고 함, 상영 불가 도장, 소파 장면, 물 마시러 일어날 확률 87%](docs/screenshots/03-ticket-1080x1350.png) |

실제 390×844 화면을 2배 해상도로 찍었습니다. 320~1280px 여섯 폭에서 **가로 넘침 0px**, axe-core WCAG 2.1 AA 위반 0건(2026-12-29, Chromium). 더 보기: [시뮬레이터](docs/screenshots/02-simulator-390x844.png), [뒤집기 안내](docs/screenshots/07-flip-390x844.png), [장면 세 개](docs/screenshots/04-phases-390x844.png), [이번 주 퀴즈](docs/screenshots/05-quiz-390x844.png), [넓은 화면](docs/screenshots/06-desktop-1280.png)

## 열어서 바로 확인하는 곳

<!-- pages:start -->
| 종류 | 페이지 수 | 열어 볼 주소 | 그 페이지의 `<title>` (2026-12-20 주차) |
|---|---|---|---|
| 작품 | 582 | [`/m/기생충/`](https://marimoisddong.github.io/play-ok/m/%EA%B8%B0%EC%83%9D%EC%B6%A9/) | 기생충, 부모님과 봐도 될까? 관람등급과 내용정보 |
| 분야 | 7 | [`/c/content-tv-anime/`](https://marimoisddong.github.io/play-ok/c/content-tv-anime/) | AI 추천 TV 애니 47편, 같이 봐도 될까? 상황별 판정 |
| 질문 | 7 | [`/q/film-korean-best-general-6/`](https://marimoisddong.github.io/play-ok/q/film-korean-best-general-6/) | “가족이랑 같이 보기 좋은 한국 영화 추천해 줘” AI 추천작, 같이 봐도 될까? |
| 상황 | 4 | [`/with/parents/`](https://marimoisddong.github.io/play-ok/with/parents/) | 부모님과 볼 영화·애니, AI 추천 몇 위부터 괜찮을까? |
| 탈출 | 1 | [`/escape/`](https://marimoisddong.github.io/play-ok/escape/) | 영화 보다 민망할 때, 폰을 뒤집으면 초인종이 울려요 |
| 사실 | 1 | [`/found/`](https://marimoisddong.github.io/play-ok/found/) | AI 추천 영화·애니에서 찾은 뜻밖의 사실 |

모든 페이지의 title, description, og:image, canonical이 서로 다릅니다. 검색에 여는 554개 주소는 [sitemap.xml](https://marimoisddong.github.io/play-ok/sitemap.xml)에 있습니다.
<!-- pages:end -->

| 확인할 것 | 있는 곳 |
|---|---|
| 데이터 옆 GenRank 원본 링크 | 첫 화면 "이번 주 AI 추천 1위" 줄마다 `genrank.com/ko-kr/c/…`, 결과의 고른 작품 아래, 작품 페이지의 `genrank.com/ko-kr/e/…`, 질문 페이지의 `genrank.com/ko-kr/q/…` |
| 새 측정 주 자동 갱신 | [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) `cron: '17 1 * * 1,2'`: 월·화 10:17(한국 시간)에 API 호출 → `data/*.json` 저장 → 테스트 → 빌드 → `gh-pages` 배포. [실행 기록](https://github.com/marimoisddong/play-ok/actions) |
| 결과 다음 행동 | 대신 틀 작품 고르기 → 볼 곳 찾기·같이 볼 사람에게 보내기 → 틀고 폰 뒤집기 대기(`nextView()`) |

<!-- case:start -->
**돌려 본 사례(첫 화면의 "예시 글로 해 보기", 부모님 기준. AI 답변 모양으로 직접 쓴 글):** 추천 5편 모두 수위는 "모름" → 영등위 자료로 **걸림 1편, 통과 2편, 확인 필요 2편**

| 작품 | AI가 적은 수위 | 이 앱이 붙인 영등위 내용정보 | 판정 |
|---|---|---|---|
| 기생충 | 모름 | 15세이상관람가, 선정성 15세급 · 폭력성 15세급 · 공포 15세급 | 걸림 |
| 국제시장 | 모름 | 12세이상관람가, 선정성 12세급 · 폭력성 12세급 · 공포 12세급 | 통과 |
| 코코 | 모름 | 전체관람가, 선정성 전체급 · 폭력성 전체급 · 공포 전체급 | 통과 |
| 이터널 선샤인 | 모름 | 15세이상관람가, 항목별 수위 자료 없음 | 확인 필요 |
| 하녀 | 모름 | 등급을 찾지 못함 | 확인 필요 |
<!-- case:end -->

## 이 앱에만 있는 것

1. **폰 뒤집기 탈출**(`src/escape.js`): 영화를 틀고 폰을 소파에 둡니다. 민망한 장면에서 뒤집으면 `deviceorientation` 기울기를 읽어 고른 소리(현관 초인종, 택배 도착, 라면 물 타이머)를 Web Audio로 울리고, 다시 들면 화면이 그 자리에서 통과한 작품 목록이나 TV 끄기 화면으로 바뀌어 있습니다. 들고 보는 자세나 0.2초 안에 스친 뒤집기에는 울리지 않고, 기울기를 못 읽는 기기에서는 단추로 똑같이 됩니다. [따로 열기](https://marimoisddong.github.io/play-ok/escape/)
2. **AI 글을 통째로 읽습니다**(`readAnswer()`): 제목을 찾고 등급·수위를 안 적은 비율을 셉니다. 첫 화면의 "AI의 진짜 답으로 해 보기"는 GenRank API가 준 질문별 답변의 작품을 그대로 판정합니다.
3. **거실 시뮬레이터**(`src/sim.js`)와 **거실 민망 지수**(`awkward()`): 네 상황 × 영등위 일곱 항목에 따라 소파의 가족이 세 장면 동안 다르게 반응합니다. 확률과 지수는 통계가 아니라 영등위 수위로 계산한 값이고 무게는 우리가 정했습니다. 장면 시각은 공개 자료에 없어 분 단위를 쓰지 않고, 수위 자료가 없으면 계산하지 않습니다.
4. **다시 올 이유**: 올 때마다 새 순위로 다시 판정하는 보관함, 매주 바뀌는 거실 퀴즈, 금·토 밤 9시 캘린더 알림(`alarm/*.ics`).

<!-- facts:start -->
## 데이터에서 찾은 사실 (측정 주 2026-12-20)

**AI 추천 한국 영화 32위 안에 전체관람가는 0편입니다.** 등급을 확인한 31편이 모두 12세 이상이고(1편은 등급을 찾지 못함), 처음 나오는 전체관람가는 33위 〈리틀 포레스트〉입니다(`allAges()`).

**AI에게 "가족이랑 같이 보기 좋은 한국 영화 추천해 줘"라고 물었더니, 판정할 수 있는 30편 중 23편이 전체관람가가 아니었습니다.** 초등 고학년 기준은 28편 중 **14편**, 중학생 기준은 28편 중 **4편**입니다.

**"만화니까 괜찮겠지"가 틀렸습니다.** AI 추천 TV 애니 10위 안에서 등급과 수위를 확인한 7편 중 **7편**이 초등 저학년 기준(전체관람가만)에, 7편 중 **5편**이 부모님 기준에 걸립니다. 같은 만화인 애니메이션 영화는 10편 중 **2편**, 9편 중 **0편**입니다(`exits()`).

**같은 15세 140편 중 45편은 선정성도 15세급, 95편은 12세급 이하입니다.** 영등위가 항목별로 매긴 값이라 우리 기준과 상관없는 사실이고, 부모님과 볼 때 등급 숫자만 믿으면 놓치는 부분입니다.

- 작품 582편 중 등급 532편, 항목별 수위 448편을 확인했습니다. 못 찾은 작품은 분모에서 빼고 화면에 몇 편인지 적습니다.
- AI 답변 42개가 작품을 276번 추천하면서 **251번(90%)**은 등급도 수위도 말하지 않았습니다. 답변 전체에서 한 번도 말하지 않은 것은 26개입니다. `hasWarning()`은 애매한 말도 언급으로 쳐서 비율이 부풀지 않게 합니다.
- AI 서비스끼리는 비교하지 않습니다. 이 단락의 숫자는 `scripts/readme.mjs`가 자동으로 씁니다.
<!-- facts:end -->

## 자료와 출처

- GenRank.com: `data/rankings.json`(7개 분야 순위), `data/questions.json`(질문 7개에 나온 작품), `data/answers.json`(답변 집계, 원문은 저장하지 않음)
- 영상물등급위원회(공공누리 자유 이용)와 KOBIS: `data/ratings.json`(작품별 등급, 항목별 수위, 출처 주소)
- 〈이터널 선샤인〉처럼 등급만 있고 항목별 수위가 공개되지 않은 옛 작품은 값을 지어내지 않고 "확인 필요"로 두며, 무엇을 먼저 볼지 적습니다. 재개봉 때 다시 심의받은 작품은 그 자료를 씁니다(중경삼림 2021).
- TV 애니는 회차 중 하나를 대표로 쓰고 작품 페이지에 적습니다. 새 작품은 `scripts/fetch-ratings.mjs`가 [영등위 공식 API](https://www.data.go.kr/data/15127668/openapi.do)로 채웁니다(선택, `KMRB_API_KEY`).

## 검색과 배포

- `scripts/build.mjs`가 위 주소를 모두 정적 HTML로 만들고, 공유 이미지는 `scripts/og.mjs`가 페이지마다 한 장씩 그립니다. `npm test`가 전체 페이지를 열어 title, description, og:title, og:description, og:image, canonical이 겹치지 않는지 확인합니다.
- JSON-LD(Movie, ItemList, HowTo, BreadcrumbList), `sitemap.xml`, `robots.txt`, `feed.xml`이 있고, 작품 페이지마다 GenRank 작품·순위·질문 원본 링크가 있습니다.
- 429와 5xx는 기다렸다 다시 부르고, 실패하면 지난 자료를 지킵니다. API 키는 GitHub Secrets의 `GENRANK_API_KEY`에만 둡니다. 저장소와 화면에는 없습니다.
기획·검수: 참가자 / AI 코딩 도구: Claude / 출처: GenRank.com
