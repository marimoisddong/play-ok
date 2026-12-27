# 틀어도 돼요?

**금요일 밤 부모님 거실 TV 앞, AI가 추천한 영화의 재생을 누르기 10초 전. 추천 글을 붙여 넣으면 영상물등급위원회 내용정보로 "상영 허가 / 상영 불가"를 찍어 주는 검열기입니다.**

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

```css
:root{--bg:#0d0f14;--panel:#161a21;--ink:#f3f0e6;--t2:16px;--tap:56px}   /* 불 끈 거실, 본문 16px, 누르는 곳 56px */
.scr{--panel:#f6f3ea;--ink:#17191c}                                       /* 켜진 스크린: 입력칸과 판정만 종이색 */
@media (max-width:640px){.wrap{padding:0 var(--s4)}.act .btn{flex:1 1 100%}}   /* 좌우 16px, 한 줄에 버튼 하나 */
```

| 첫 화면 | 거실 시뮬레이터 결과 | 티켓 1080×1350 |
|---|---|---|
| ![불 끈 거실에 켜진 종이색 스크린. 한 줄 설명, 붙여 넣기 칸, 부모님·썸남썸녀·조카·혼자 밤에 단추 네 개, 판정하기가 한 화면에 들어온다](docs/screenshots/01-home-390x844.png) | ![기생충 클라이맥스. 엄마가 컵을 들고 문으로 나가고 아빠는 리모컨을 들었다. 헛기침 70%, 리모컨 뺏길 확률 61%, 물 마시러 일어날 확률 87%](docs/screenshots/02-simulator-390x844.png) | ![AI가 부모님 앞에서 기생충 틀라고 함, 상영 불가 도장, 소파 장면, 물 마시러 일어날 확률 87%](docs/screenshots/03-ticket-1080x1350.png) |

실제 390×844 화면을 2배 해상도로 찍었습니다. 320~1280px 여섯 폭에서 **가로 넘침 0px**, axe-core WCAG 2.1 AA 위반 0건(2026-12-28, Chromium). 더 보기: [장면 세 개](docs/screenshots/04-phases-390x844.png), [이번 주 퀴즈](docs/screenshots/05-quiz-390x844.png), [넓은 화면](docs/screenshots/06-desktop-1280.png)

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

1. **거실 시뮬레이터**(`src/sim.js`): 등급표 대신 소파를 보여 줍니다. 오프닝, 중반 위기, 클라이맥스를 누르면 인라인 SVG로 그린 가족이 헛기침하고, 리모컨을 찾고, 물 마시러 나갑니다. 네 상황 × 일곱 항목 × 두 세기로 반응 56가지가 다르고, 게이지 셋과 기록이 함께 바뀝니다. 확률은 통계가 아니라 영등위 수위로 계산한 상상이며, 장면 시각은 공개 자료에 없어 분 단위를 지어내지 않고 약한 항목부터 차례로 틉니다.
2. **거실 민망 지수(0~100)**: 영등위 일곱 항목을 상황마다 다른 무게로 더합니다(`awkward()`). 통과는 0~59, 하나라도 걸리면 60부터입니다. 무게는 우리가 정했고, 수위 자료가 없으면 계산하지 않습니다. [이번 주 순위](https://marimoisddong.github.io/play-ok/awkward/)
3. **AI 글을 통째로 읽습니다**: 제목을 찾고 등급·수위를 안 적은 비율을 셉니다(`readAnswer()`). 걸린 작품 옆에 통과작을 붙이고, 빠뜨린 조건을 채운 다시 물을 문장을 만듭니다(`askText()`).
4. **다시 올 이유**: 새로 50위 안에 든 작품으로 매주 바뀌는 거실 퀴즈, 통과작을 담는 보관함(`localStorage`, 올 때마다 새 순위로 다시 판정), 금·토 밤 9시 캘린더 알림(`alarm/*.ics`), 화요일마다 바뀌는 순위.

<!-- facts:start -->
## 데이터에서 찾은 사실 (측정 주 2026-12-20)

**AI에게 "가족이랑 같이 보기 좋은 한국 영화 추천해 줘"라고 물었더니, 판정할 수 있는 30편 중 23편이 전체관람가가 아니었습니다.** 초등 고학년 기준은 28편 중 **14편**, 중학생 기준은 28편 중 **4편**입니다.

**"만화니까 괜찮겠지"가 틀렸습니다.** AI 추천 TV 애니 10위 안에서 등급과 수위를 확인한 7편 중 **7편**이 초등 저학년 기준(전체관람가만)에, 7편 중 **5편**이 부모님 기준에 걸립니다. 같은 만화인 애니메이션 영화는 10편 중 **2편**, 9편 중 **0편**입니다(`exits()`).

**같은 15세 140편 중 45편은 선정성도 15세급, 95편은 12세급 이하입니다.** 영등위가 항목별로 매긴 값이라 우리 기준과 상관없는 사실이고, 부모님과 볼 때 등급 숫자만 믿으면 놓치는 부분입니다.

| 누구랑 | 실제로 물은 질문 | 걸린 작품 | 선을 한 단계 풀면 | 조이면 |
|---|---|---|---|---|
| 썸남·썸녀 | 할리우드 로맨틱 코미디 영화 추천해 줘 | 13편 중 **7편** | 12편 중 **2편** | 16편 중 **16편** |
| 혼자 밤에 | 요즘 볼 만한 영화 추천해 줘 | 31편 중 **9편** | 31편 중 **1편** | 31편 중 **22편** |

- 작품 582편 중 등급 532편, 항목별 수위 448편을 확인했습니다. 못 찾은 작품은 분모에서 빼고 화면에 몇 편인지 적습니다.
- AI 답변 42개가 작품을 276번 추천하면서 **251번(90%)**은 등급도 수위도 말하지 않았습니다. 답변 전체에서 한 번도 말하지 않은 것은 26개입니다. `hasWarning()`은 애매한 말도 언급으로 쳐서 비율이 부풀지 않게 합니다.
- 계산: `src/view.js`의 `leadView()`, `src/core.js`의 `summarize()`, `sameGrade()`, `shiftRule()`. AI 서비스끼리는 비교하지 않습니다. 이 단락은 `scripts/readme.mjs`가 자동으로 씁니다.
<!-- facts:end -->

## 자료와 출처

| 파일 | 내용 | 출처 |
|---|---|---|
| `data/rankings.json`, `data/questions.json`, `data/answers.json` | 7개 분야 순위, 질문 7개에 나온 작품, 답변 집계(원문은 저장하지 않음) | GenRank.com |
| `data/ratings.json` | 작품별 등급과 항목별 수위, 출처 주소 | 영상물등급위원회(공공누리 자유 이용), KOBIS |

- 〈이터널 선샤인〉처럼 등급만 있고 항목별 수위가 공개되지 않은 옛 작품은 값을 지어내지 않고 "확인 필요"로 두며, 무엇을 먼저 볼지 적습니다. 재개봉 때 다시 심의받은 작품은 그 자료를 씁니다(중경삼림 2021).
- TV 애니는 회차 중 하나를 대표로 쓰고 작품 페이지에 적습니다. 새 작품은 `scripts/fetch-ratings.mjs`가 [영등위 공식 API](https://www.data.go.kr/data/15127668/openapi.do)로 채웁니다(선택, `KMRB_API_KEY`).
- 429와 5xx는 기다렸다 다시 부르고, 실패하면 지난 자료를 지킵니다.

## 검색과 배포

- `scripts/build.mjs`가 작품 `/m/*`, 분야 `/c/*`, 질문 `/q/*`, 상황 `/with/*`, 지수 순위 `/awkward/`를 정적 HTML로 만듭니다. **페이지마다 title, description, og:title, og:description, og:image, canonical이 모두 다르고**, 공유 이미지는 `scripts/og.mjs`가 작품 이름과 지수를 넣어 한 장씩 그립니다. `npm test`가 전체 페이지를 열어 겹치는 값이 없는지 확인합니다.
- JSON-LD(Movie, ItemList, BreadcrumbList), `sitemap.xml`, `robots.txt`, `feed.xml`이 있고, 작품 페이지마다 GenRank 작품·순위·질문 원본 링크가 있습니다.
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)이 저장소에 있습니다. 월·화 10:17(한국 시간) cron으로 새 자료를 받아 테스트와 빌드를 거쳐 `gh-pages`에 올립니다. 키는 GitHub Secrets의 `GENRANK_API_KEY`에만 둡니다.

기획·검수: 참가자 / AI 코딩 도구: Claude / 출처: GenRank.com
