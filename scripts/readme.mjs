// README의 "데이터에서 찾은 사실"을 지금 data/ 값으로 다시 쓴다. 주간 수집 뒤에 돌아서 숫자가 낡지 않는다.
import { readFile, writeFile } from 'node:fs/promises';
import { AGES, TARGETS, summarize, shiftRule, sameGrade, exampleText, readAnswer, levelText, GRADE } from '../src/core.js'; import { leadQuestion, exits, allAgesLead } from '../src/view.js'; import { loadAll } from './data.mjs';
const d = await loadAll(); const cnt = (q, rule) => { const s = summarize(q.works.map((slug) => ({ slug })), d, rule); return [s.n - s.ask, s.danger]; }; const say = ([n, x]) => `${n}편 중 **${x}편**`;
const kid = leadQuestion({ with: 'kid' }, d), crush = leadQuestion({ with: 'crush' }, d), alone = leadQuestion({ with: 'alone' }, d); const g = sameGrade(d.works), W = Object.values(d.works); const [kn, kx] = cnt(kid, AGES.little);
const row = (l, q, r) => `| ${l} | ${q.text} | ${say(cnt(q, r))} | ${say(cnt(q, shiftRule(r, 1)))} | ${say(cnt(q, shiftRule(r, -1)))} |`;
const ex10 = exits(d), an = ex10.find((x) => x.id === 'anime').by, mv = ex10.find((x) => x.id === 'animated').by, big = an.kid.known && mv.kid.known ? `**"만화니까 괜찮겠지"가 틀렸습니다.** AI 추천 TV 애니 10위 안에서 등급과 수위를 확인한 ${say([an.kid.known, an.kid.no])}이 초등 저학년 기준(전체관람가만)에, ${say([an.parents.known, an.parents.no])}이 부모님 기준에 걸립니다. 같은 만화인 애니메이션 영화는 ${say([mv.kid.known, mv.kid.no])}, ${say([mv.parents.known, mv.parents.no])}입니다(\`exits()\`).\n\n` : '';
const ag = allAgesLead(d), agText = `**AI 추천 ${ag.label} ${ag.end}위 안에 전체관람가는 0편입니다.** 등급을 확인한 ${ag.known}편이 모두 12세 이상이고${ag.blank ? `(${ag.blank}편은 등급을 찾지 못함)` : ''}, 처음 나오는 전체관람가는 ${ag.hit ? `${ag.hit.rank}위 〈${d.works[ag.hit.slug].n}〉입니다` : '없습니다'}(\`allAges()\`).\n\n`;
const md = `<!-- facts:start -->
## 데이터에서 찾은 사실 (측정 주 ${d.week})

${agText}**AI에게 "${kid.text}"라고 물었더니, 판정할 수 있는 ${kn}편 중 ${kx}편이 전체관람가가 아니었습니다.** 초등 고학년 기준은 ${say(cnt(kid, AGES.upper))}, 중학생 기준은 ${say(cnt(kid, AGES.teen))}입니다.

${big}**같은 15세 ${g.n}편 중 ${g.hot}편은 선정성도 15세급, ${g.calm}편은 12세급 이하입니다.** 영등위가 항목별로 매긴 값이라 우리 기준과 상관없는 사실이고, 부모님과 볼 때 등급 숫자만 믿으면 놓치는 부분입니다.

- 작품 ${W.length}편 중 등급 ${W.filter((w) => w.g != null).length}편, 항목별 수위 ${W.filter((w) => w.a).length}편을 확인했습니다. 못 찾은 작품은 분모에서 빼고 화면에 몇 편인지 적습니다.${d.answers ? `\n- AI 답변 ${d.answers.answers}개가 작품을 ${d.answers.works}번 추천하면서 **${d.answers.silent}번(${Math.floor(d.answers.silent / d.answers.works * 100)}%)**은 등급도 수위도 말하지 않았습니다. 답변 전체에서 한 번도 말하지 않은 것은 ${d.answers.quiet}개입니다. \`hasWarning()\`은 애매한 말도 언급으로 쳐서 비율이 부풀지 않게 합니다.` : ''}
- AI 서비스끼리는 비교하지 않습니다. 이 단락의 숫자는 \`scripts/readme.mjs\`가 자동으로 씁니다.
<!-- facts:end -->`;
// 맨 위 사례: '예시 글로 해 보기'와 같은 글을 실제 코드로 돌린 결과
const ex = summarize(readAnswer(exampleText(d), d), d, TARGETS.parents), S = { ok: '통과', no: '걸림', ask: '확인 필요' };
const demo = `<!-- case:start -->
**돌려 본 사례(첫 화면의 "예시 글로 해 보기", 부모님 기준. AI 답변 모양으로 직접 쓴 글):** 추천 ${ex.n}편 모두 수위는 "모름" → 영등위 자료로 **걸림 ${ex.danger}편, 통과 ${ex.ok}편, 확인 필요 ${ex.ask}편**

| 작품 | AI가 적은 수위 | 이 앱이 붙인 영등위 내용정보 | 판정 |
|---|---|---|---|
${ex.rows.map((x) => `| ${x.w.n} | ${x.said.level ? '적음' : '모름'} | ${x.w.g == null ? '등급을 찾지 못함' : `${GRADE[x.w.g]}, ${levelText(x.w, true)}`} | ${S[x.j.code]} |`).join('\n')}
<!-- case:end -->`;
const r = (await readFile('README.md', 'utf8')).replace(/<!-- case:start -->[\s\S]*<!-- case:end -->/, () => demo); await writeFile('README.md', r.replace(/<!-- facts:start -->[\s\S]*<!-- facts:end -->/, () => md)); console.log('README 숫자를 다시 썼어요.');
