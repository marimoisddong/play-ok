# 틀어도 돼요?

**한 줄 정의: AI가 추천한 영화·애니 글을 붙여 넣으면, 부모님·썸남썸녀·조카 옆에서 틀어도 되는지 영상물등급위원회 내용정보로 미리 검열하는 웹서비스.**

바로 열기: https://marimoisddong.github.io/play-ok/ (GenRank 2027 개발 트랙, 참가번호 0170)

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

## 실행 순서

```bash
npm install        # Node 20 이상, 의존성 0개
npm test           # 판정 규칙, 글 읽기, 자료, 정적 페이지 검사
npm run build      # dist/ 에 정적 HTML 생성
GENRANK_API_KEY=발급받은_키 node scripts/fetch-genrank.mjs   # 새 주 순위와 답변 받기
npm start          # http://localhost:4174 에서 확인
```

## 호출하는 GenRank.com API 경로

`scripts/fetch-genrank.mjs`가 부릅니다. 기준 주소 `https://www.genrank.com/api/v2`, 인증 `Authorization: Bearer $GENRANK_API_KEY`.

| 경로 | 파라미터 | 쓰는 값 | 쓰는 곳 |
|---|---|---|---|
| `GET /categories/{key}/rankings` | `key` = `content-film`, `content-film-korean`, `content-film-japanese`, `content-film-hollywood`, `content-film-european`, `content-film-animated`, `content-tv-anime` / `language=ko` / `limit=50` | `rankings[].rank, name, slug, previous_rank`, `week_start` | 첫 통과 순위, 탈락률, 대신 볼 작품 |
| `GET /questions/{slug}/results` | 상황을 물은 질문 7개(`film-korean-best-general-6`, `film-hollywood-best-general-3`, `film-best-general` 등, 목록은 `data/questions.json`) / `language=ko` | `responses[].response_text`, `question.text` | 추천된 작품 판정, 등급을 안 적은 비율 |

429와 5xx는 기다렸다 다시 부르고, 실패하면 지난 자료를 지킵니다. 답변 원문은 저장하지 않고 개수만 남깁니다.

## 휴대폰 화면 (`src/style.css`, 390px 기준)

```css
:root{--t2:16px;--t4:23px;--s2:8px;--s4:16px;--tap:48px}      /* 본문 16px, 여백 4의 배수, 버튼 48px */
@media (max-width:640px){.wrap{padding:0 var(--s4)}.act .btn{flex:1 1 100%}}   /* 좌우 16px, 한 줄 버튼 */
```

| 첫 화면 | 붙여 넣은 결과 | 작품 페이지 | 판정 티켓 저장 |
|---|---|---|---|
| ![거실 스크린에 큰 숫자가 뜨고 소파에 고른 사람들이 앉아 있으며, 바로 아래에서 누구랑 볼지 고르고 글을 붙여 넣는 화면](docs/1-first.png) | ![스크린에 상영 불가 도장이 찍히고 걸린 작품의 이유와 대신 볼 작품이 나온 화면](docs/2-result.png) | ![작품의 상황별 판정과 항목별 심의표, GenRank 원본 링크](docs/3-work.png) | ![상영 불가 도장이 찍힌 거실 민망 경보 티켓](docs/4-ticket.png) |

첫 화면은 어두운 거실의 스크린입니다. 누구와 볼지 고르면 소파에 앉은 사람이 바뀌고, 판정하면 필름이 지나간 뒤 "상영 불가" 도장이 찍힙니다(움직임 줄이기 설정이면 바로 표시).

320, 360, 390, 430, 768, 1280px에서 가로 넘침 0px, axe-core WCAG 2.1 AA 위반 0건(2026-12-26, Chromium). [넓은 화면](docs/5-desktop.png)은 왼쪽에서 붙여 넣고 오른쪽에서 봅니다.

<!-- facts:start -->
## 데이터에서 찾은 사실 (측정 주 2026-12-20)

**AI에게 "가족이랑 같이 보기 좋은 한국 영화 추천해 줘"라고 물었더니, 판정할 수 있는 30편 중 23편이 전체관람가가 아니었습니다.** 초등 고학년 기준은 28편 중 **14편**, 중학생 기준은 28편 중 **4편**입니다.

**같은 15세 139편 중 45편은 선정성도 15세급, 94편은 12세급 이하입니다.** 영등위가 항목별로 매긴 값이라 우리 기준과 상관없는 사실이고, 부모님과 볼 때 등급 숫자만 믿으면 놓치는 부분입니다.

| 누구랑 | 실제로 물은 질문 | 걸린 작품 | 선을 한 단계 풀면 | 조이면 |
|---|---|---|---|---|
| 썸남·썸녀 | 할리우드 로맨틱 코미디 영화 추천해 줘 | 13편 중 **7편** | 12편 중 **2편** | 16편 중 **16편** |
| 혼자 밤에 | 요즘 볼 만한 영화 추천해 줘 | 31편 중 **9편** | 31편 중 **1편** | 31편 중 **22편** |

- 작품 582편 중 등급 532편, 항목별 수위 447편을 확인했습니다. 못 찾은 작품은 분모에서 빼고 화면에 몇 편인지 적습니다.
- AI 답변 42개가 작품을 276번 추천하면서 **251번(90%)**은 등급도 수위도 말하지 않았습니다. 답변 전체에서 한 번도 말하지 않은 것은 26개입니다. `hasWarning()`은 애매한 말도 언급으로 쳐서 비율이 부풀지 않게 합니다.
- 계산: `src/view.js`의 `leadView()`, `src/core.js`의 `summarize()`, `sameGrade()`, `shiftRule()`. AI 서비스끼리는 비교하지 않습니다. 이 단락은 `scripts/readme.mjs`가 자동으로 씁니다.
<!-- facts:end -->

## 단순 등급 검색기와 다른 점

1. 제목 하나를 찾는 대신 **AI가 써 준 글을 통째로** 읽어 작품을 찾고, 등급·수위를 안 적은 비율을 셉니다(`readAnswer()`).
2. 등급 하나가 아니라 영등위의 **일곱 항목**(주제, 선정성, 폭력성, 대사, 공포, 약물, 모방위험)을 상황과 조카 나이마다 다른 선으로 자릅니다(`TARGETS`, `AGES`, `judge()`).
3. 걸린 작품 옆에 같은 분야의 통과작을 붙이고(`alternatives()`), AI가 빠뜨린 조건을 채운 **다시 물을 문장**을 만들어 줍니다(`askText()`).

통과선은 우리가 정한 값입니다. 그래서 한 단계 풀고 조였을 때의 숫자를 함께 보여 주고, 화면에서 바꿀 수 있게 했습니다.

## 자료와 출처

| 파일 | 내용 | 출처 |
|---|---|---|
| `data/rankings.json` | 7개 분야 순위 | GenRank.com. 첫 자료는 공개 분야 페이지, 이후 API |
| `data/ratings.json` | 작품별 등급과 항목별 수위, 출처 주소 | 영상물등급위원회(공공누리 자유 이용), KOBIS |
| `data/questions.json` | GenRank 질문 7개에 나온 작품 | GenRank 질문 페이지 |

- 항목별 수위가 없는 옛 작품은 전체관람가가 아니면 "확인 필요"로 둡니다. 옛 등급은 기준이 달라 2003년 〈주온〉도 12세였습니다.
- TV 애니는 OTT 자체등급분류 회차 중 하나를 대표로 쓰고, 어느 회차 기준인지 작품 페이지에 적습니다. 결말 분위기는 공식 자료가 없어 다루지 않습니다.
- 새로 순위에 든 작품은 `scripts/fetch-ratings.mjs`가 [영등위 공식 API](https://www.data.go.kr/data/15127668/openapi.do)로 채웁니다(선택, `KMRB_API_KEY`).

## 검색과 배포

- 작품 `/m/`, 분야 `/c/`, 상황 `/with/`, 질문 `/q/`마다 정적 HTML을 만들고 title, description, og:image, JSON-LD(Movie, ItemList, BreadcrumbList), `sitemap.xml`, `feed.xml`(RSS)을 넣습니다.
- 작품 페이지마다 GenRank 작품, 순위, 그 작품이 나온 질문의 원본 링크가 있습니다.
- `.github/workflows/deploy.yml`이 월·화 오전에 새 주 자료를 받아 테스트와 빌드를 거쳐 `gh-pages` 브랜치에 올립니다. 키는 GitHub Secrets의 `GENRANK_API_KEY`에만 둡니다.

기획·검수: 참가자 / AI 코딩 도구: Claude / 출처: GenRank.com
