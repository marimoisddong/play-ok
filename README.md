# 틀어도 돼요?

**한 줄 정의: AI가 추천한 영화·애니 글을 붙여 넣으면, 부모님·썸남썸녀·조카 옆에서 틀어도 되는지 영상물등급위원회 내용정보로 미리 검열하는 웹서비스.**

바로 열기: https://marimoisddong.github.io/play-ok/ (GenRank 2027 개발 트랙, 참가번호 0170)

## 실행 순서

Node 20 이상. 외부 패키지는 없습니다.

```bash
npm install        # 의존성 0개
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
| `GET /questions/{slug}/results` | `film-korean-best-general-6`, `film-korean-best-general-3`, `animated-movies-all-ages-ko` / `language=ko` | `responses[].response_text`, `question.text` | 추천된 작품 판정, 등급을 안 적은 비율 |

429와 5xx는 기다렸다 다시 부르고, 실패하면 지난 자료를 지킵니다. 답변 원문은 저장하지 않고 개수만 남깁니다.

## 휴대폰 화면 (`src/style.css`, 390px 기준)

```css
:root{--t2:16px;--t4:23px;--s2:8px;--s4:16px;--tap:48px}      /* 본문 16px, 여백 4의 배수, 버튼 48px */
@media (max-width:640px){.wrap{padding:0 var(--s4)}.act .btn{flex:1 1 100%}}   /* 좌우 16px, 한 줄 버튼 */
```

| 첫 화면 | 붙여 넣은 결과 | 작품 페이지 | 경보 티켓 저장 |
|---|---|---|---|
| ![누구랑 보는지 고르는 버튼 네 개, 글 붙여 넣기 칸, 조카와 볼 한국 영화는 33위에서야 나온다는 제목이 있는 화면](docs/1-first.png) | ![부모님 옆에서 5편 중 3편이 걸린다는 결과와 대신 볼 작품](docs/2-result.png) | ![작품의 상황별 판정과 항목별 심의표](docs/3-work.png) | ![거실 민망 경보 티켓 이미지](docs/4-ticket.png) |

320, 360, 390, 430, 768, 1280px에서 가로 넘침 0px, axe-core WCAG 2.1 AA 위반 0건(2026-12-26, Chromium). [넓은 화면](docs/5-desktop.png)은 왼쪽에서 붙여 넣고 오른쪽에서 봅니다.

## 데이터에서 찾은 사실 (측정 주 2026-12-20)

**조카와 볼 한국 영화는 AI 추천 1~10위가 모두 탈락하고, 33위 〈리틀 포레스트〉에서야 처음 통과합니다.**

| 누구랑 | 한국 영화 첫 통과 | 1~10위 탈락 | TV 애니 첫 통과 |
|---|---|---|---|
| 조카·어린이 | **33위** 리틀 포레스트 | 10편 중 10편 | 14위 블루이 |
| 썸남·썸녀 | 6위 국제시장 | 9편 중 7편 | 10위 푸른 상자 2기 |
| 부모님 | 3위 극한직업 | 9편 중 4편 | 5위 장송의 프리렌 |
| 혼자 밤에 | 3위 극한직업 | 7편 중 4편 | 3위 스파이×가족 |

- "가족이랑 같이 보기 좋은 한국 영화"를 물었는데, 판정할 수 있는 22편 중 17편이 전체관람가가 아니었습니다.
- 같은 15세 97편도 선정성은 33편이 15세급, 64편이 12세급 이하입니다. 등급만 봐서는 부모님 앞에서 민망할지 알 수 없습니다.
- 계산: `src/core.js`의 `firstPass()`, `dropRate()`, `sameGrade()`. 확인 필요는 분모에서 뺍니다. AI 서비스끼리는 비교하지 않습니다.

## 단순 등급 검색기와 다른 점

1. 제목 하나를 찾는 대신 **AI가 써 준 글을 통째로** 읽어 작품을 찾고, 등급·수위를 안 적은 비율을 셉니다(`readAnswer()`).
2. 등급 하나가 아니라 영등위의 **일곱 항목**(주제, 선정성, 폭력성, 대사, 공포, 약물, 모방위험)을 상황마다 다른 선으로 자릅니다(`TARGETS`, `judge()`).
3. 걸린 작품 옆에 같은 분야에서 순위가 가장 높은 통과작을 붙입니다(`alternatives()`).

통과선은 영등위가 아니라 우리가 정한 값이며 화면의 "통과 기준 바꾸기"에서 고칠 수 있습니다.

## 자료와 출처

| 파일 | 내용 | 출처 |
|---|---|---|
| `data/rankings.json` | 7개 분야 순위 | GenRank.com. 첫 자료는 공개 분야 페이지, 이후 API |
| `data/ratings.json` | 등급 339편, 항목별 수위 273편, 작품마다 출처 주소 | 영상물등급위원회(공공누리 자유 이용), KOBIS |
| `data/questions.json` | GenRank 질문 3개에 나온 작품 | GenRank 질문 페이지 |

- 항목별 수위가 없는 옛 작품은 전체관람가가 아니면 "확인 필요"로 둡니다. 옛 등급은 기준이 달라 2003년 〈주온〉도 12세였습니다.
- TV 애니는 OTT 자체등급분류 회차 중 하나를 대표로 쓰고, 어느 회차 기준인지 작품 페이지에 적습니다. 결말 분위기는 공식 자료가 없어 다루지 않습니다.
- 새로 순위에 든 작품은 `scripts/fetch-ratings.mjs`가 [영등위 공식 API](https://www.data.go.kr/data/15127668/openapi.do)로 채웁니다(선택, `KMRB_API_KEY`).

## 배포

`site.config.json`의 주소를 확인하고, GitHub Secrets에 `GENRANK_API_KEY`를 넣고, Pages Source를 GitHub Actions로 바꾼 뒤 푸시합니다. `.github/workflows/deploy.yml`이 월·화 오전에 새 주 자료를 받아 테스트, 빌드, 배포합니다. 키는 코드에 넣지 않습니다.

기획·검수: 참가자 / AI 코딩 도구: Claude / 출처: GenRank.com
