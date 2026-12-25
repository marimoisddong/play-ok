// 판정 규칙과 글 읽기. 화면(DOM)을 모르는 순수 함수만 둔다. 빌드와 브라우저와 테스트가 함께 쓴다.
export const AXES = ['주제', '선정성', '폭력성', '대사', '공포', '약물', '모방위험'];
export const WHY = ['무거운 주제', '선정적인 장면', '폭력 장면', '거친 욕설', '무서운 장면', '약물 장면', '따라 하면 위험한 장면'];
export const LEVELS = [0, 12, 15, 19];
export const LV = { 0: '전체', 12: '12세', 15: '15세', 19: '청불' };
export const GRADE = { 0: '전체관람가', 12: '12세이상관람가', 15: '15세이상관람가', 19: '청소년관람불가' };
export const CATS = [
  { id: 'film', key: 'content-film', label: '영화 전체' }, { id: 'korean', key: 'content-film-korean', label: '한국 영화' },
  { id: 'japanese', key: 'content-film-japanese', label: '일본 영화' }, { id: 'hollywood', key: 'content-film-hollywood', label: '할리우드 영화' },
  { id: 'european', key: 'content-film-european', label: '유럽 영화' }, { id: 'animated', key: 'content-film-animated', label: '애니메이션 영화' },
  { id: 'anime', key: 'content-tv-anime', label: 'TV 애니' },
];
// 누구와 보느냐에 따른 통과선. top은 영등위 관람등급, cut은 AXES 순서의 항목별 상한. 우리가 정한 값이고 화면에서 바꿀 수 있다.
export const TARGETS = {
  parents: { label: '부모님', with: '부모님과', near: '부모님 옆에서', top: 15, cut: [15, 12, 15, 15, 15, 15, 15], rule: '청불은 빼고, 선정성은 12세급까지만', mood: '거실이 조용해질' },
  crush: { label: '썸남·썸녀', with: '썸남·썸녀와', near: '썸 타는 사이에', top: 15, cut: [15, 12, 12, 15, 12, 15, 15], rule: '청불은 빼고, 선정성·폭력성·공포는 12세급까지만', mood: '분위기가 식을' },
  kid: { label: '조카·어린이', with: '조카와', near: '조카 옆에서', top: 0, cut: [0, 0, 0, 0, 0, 0, 0], rule: '전체관람가만', mood: '급히 꺼야 할' },
  alone: { label: '혼자 밤에', with: '혼자 밤에', near: '혼자 밤에', top: 19, cut: [19, 19, 15, 19, 12, 19, 15], rule: '공포는 12세급, 폭력성과 모방위험은 15세급까지만', mood: '불 켜고 자야 할' },
};
export const ruleOf = (target, cut) => { const t = TARGETS[target]; return cut ? { top: cut[0], cut: cut.slice(1) } : t; };
export const encodeCut = (c) => c.join('.');
export function decodeCut(s) { const c = String(s || '').split('.').map(Number); return c.length === 8 && c.every((x) => LEVELS.includes(x)) ? c : null; }

// ok 통과 / no 걸림 / ask 확인 필요. 항목별 수위가 없는 작품은 전체관람가일 때만 통과시킨다.
// 옛 등급은 기준이 지금과 달라서다(2003년 〈주온〉이 12세관람가였다). 추측해서 통과시키지 않는다.
export function judge(w, rule) {
  if (!w || w.g == null) return { code: 'ask', over: [], note: w?.nt || '영등위 등급을 찾지 못했어요' };
  const over = w.a ? w.a.map((v, i) => ({ i, v, cut: rule.cut[i], gap: v - rule.cut[i] })).filter((x) => x.gap > 0).sort((a, b) => b.v - a.v || b.gap - a.gap || (a.i || 9) - (b.i || 9)) : [];
  if (over.length) return { code: 'no', over };
  if (w.g > rule.top) return { code: 'no', over: [], note: '관람등급이 기준을 넘어요' };
  if (w.a) return { code: 'ok', over: [] };
  if (w.g === 0) return { code: 'ok', over: [] };
  return { code: 'ask', over: [], note: '항목별 수위 자료가 없어요' };
}
export const reason = (j) => (j.over.length ? j.over.slice(0, 2).map((x) => `${AXES[x.i]} ${LV[x.v]}급`).join(', ') : j.note || '모든 항목이 기준 안이에요');

// 순위를 1위부터 내려가며 처음 통과하는 자리
export function firstPass(cat, works, rule) {
  const rows = cat.items.filter((x) => works[x.slug]).map((x) => ({ ...x, w: works[x.slug], j: judge(works[x.slug], rule) }));
  const at = rows.findIndex((x) => x.j.code === 'ok'); const n = (c) => rows.filter((x) => x.j.code === c).length;
  return { rows, hit: at < 0 ? null : rows[at], before: at < 0 ? rows : rows.slice(0, at), no: n('no'), ok: n('ok'), ask: n('ask') };
}
// 상위 몇 편 중 몇 편이 걸리나. 분모는 판정이 난 작품만 센다.
export function dropRate(cat, works, rule, top = 50) { const r = firstPass({ items: cat.items.filter((x) => x.rank <= top) }, works, rule); const known = r.no + r.ok; return { ...r, known, pct: known ? Math.round((r.no / known) * 100) : null }; }

// 걸린 작품 대신: 같은 분야에서 순위가 높은 통과작부터. 이미 나온 작품은 뺀다.
export function alternatives(slug, data, rule, skip = new Set(), n = 1) {
  const w = data.works[slug]; const out = []; const cats = [...(w?.c || []).map(([c]) => c)].filter((c) => c !== 'film'); if (!cats.length) cats.push('film');
  for (const id of [...cats, 'film']) for (const x of data.cats.find((c) => c.id === id).items) {
    if (out.length >= n) return out; const y = data.works[x.slug];
    if (y && x.slug !== slug && !skip.has(x.slug) && !out.some((o) => o.slug === x.slug) && judge(y, rule).code === 'ok') out.push({ slug: x.slug, w: y, cat: id, rank: x.rank });
  }
  return out;
}

// ---- AI 추천 글 읽기 ----
export const squash = (s) => String(s).toLowerCase().normalize('NFKC').replace(/[^0-9a-z가-힣ぁ-んァ-ヶ一-龥]/g, '');
const WARN = /전체\s*관람|관람\s*등급|\d{2}\s*세\s*(?:이상|관람|이용|급|등급|미만)|(?:12|15|18|19)\s*(?:금|세(?=\s*(?:부터|이에요|예요|이고|이며|라|인데|입니다|\)|,|\.|\/|\||$)))|청불|청소년\s*관람|(?<![A-Za-z])(?:PG-?13|R\s*등급|R-?rated)|수위|선정적|선정성|폭력적|폭력성|노출|베드신|고어|잔인|잔혹|유혈|트라우마|욕설/i;
export const hasWarning = (s) => WARN.test(s);
const OPEN = '〈《「『<“"‘\'', CLOSE = '〉》」』>”"’\'';
// 한 줄에서 제목일 만한 조각: 따옴표나 꺾쇠 안, 굵은 글씨, 번호 뒤, 쉼표로 나눈 조각
const bare = (x) => x.replace(/^\s*\d+\s*[.)위]\s*/, '').replace(/\s*[(（].*$/, '').replace(/[*_:：]/g, ' ').trim();
const TAIL = /\s*(?:을|를|이|가|은|는|도)?\s*(?:추천|어때|있어|좋아|괜찮|보세|등이|등을|정도|입니다|이에요|예요).*$/;
function chunks(raw) {
  const line = raw.replace(/^[\s>#]+/, ''); const cells = /^\|/.test(line) ? line.split('|').map((x) => x.trim()).filter(Boolean) : null;
  const strong = [...line.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]); for (const m of line.matchAll(new RegExp(`[${OPEN}]([^${OPEN}${CLOSE}]{1,40})[${CLOSE}]`, 'g'))) strong.push(m[1]);
  const mark = /^(?:[-*•·]\s|\d+\s*[.)위])/.test(line) || !!cells; const body = line.replace(/^(?:[-*•·]\s+|\d+\s*[.)위]\s*)+/, '').replace(/[*_`|]/g, ' ').trim();
  const lead = cells ? cells.find((x) => !/^[\d위.\s]+$/.test(x)) || '' : body.split(/\s*(?:[:：(（]|\s[-–—]\s)/)[0];
  const list = cells ? [] : body.split(/\s*[,/·、]\s*/).map((x) => bare(x).replace(/^(?:와|과|그리고)\s+/, '').replace(TAIL, '').trim());
  const all = [...strong, ...(cells || []), lead, body, ...list].flatMap((x) => [x, bare(x), bare(x).replace(TAIL, '')]).map((x) => x.trim()).filter(Boolean);
  return { all: [...new Set(all)], numbered: /^\d+\s*[.)위]/.test(line), mark, quoted: strong[0] ? bare(strong[0]) : null, lead: bare(lead), list: list.length > 1 ? list : [], first: list[0] || '', rule: !!cells && (cells.every((x) => /^:?-+:?$/.test(x)) || /^(?:순위|번호|제목|작품|영화)/.test(cells[0])) };
}
const JUNK = /추천|이유|줄거리|장르|감독|출연|배우|포인트|특징|팁|등급|러닝|분위기|한 줄|참고|주의|작품성|재미|감동|관람|넷플릭스|디즈니\+|티빙|왓챠|웨이브|쿠팡플레이/;
export function readAnswer(text, data) {
  const names = []; const seenKey = new Set();
  for (const [slug, w] of Object.entries(data.works)) for (const n of [w.n, ...(w.al || [])]) { const k = squash(n); if (k && !seenKey.has(k)) { seenKey.add(k); names.push({ k, slug }); } }
  names.sort((a, b) => b.k.length - a.k.length); const byKey = new Map(names.map((x) => [x.k, x.slug]));
  const found = []; const seen = new Set(); let last = null;
  const lines = String(text).slice(0, 12000).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const push = (x) => { const id = x.slug || squash(x.name); if (seen.has(id)) return; seen.add(id); found.push(x); };
  for (const line of lines) {
    const c = chunks(line); if (c.rule) continue; const here = []; let s = squash(line.replace(/\((?:19|20)\d\d[^)]*\)/g, ' '));
    for (const p of c.all) { const slug = byKey.get(squash(p)); if (slug && !here.includes(slug)) here.push(slug); }
    // 두세 글자 제목이 조각 끝에 올 때: "파묘 추천해요"이거나, 같은 줄에 다른 작품이 있는 목록일 때만 받는다
    const ends = [...c.list, ...(/추천|어때/.test(line) ? [c.first] : [])]; if (/추천|어때/.test(line) || (here.length && c.list.length)) for (const x of ends) for (const p of x.split(/\s+|(?<=[가-힣])(?:랑|이랑|하고)\s/).slice(-1)) { const slug = byKey.get(squash(p)); if (slug && squash(p).length >= 2 && !here.includes(slug)) here.push(slug); }
    for (const slug of here) for (const n of names) if (n.slug === slug) s = s.replace(n.k, '#');
    // 네 글자 이상 제목만 문장 속에서 찾는다. 뒤에 숫자가 붙으면 속편이라 다른 작품이다.
    for (const n of names) { if (n.k.length < 4) continue; const i = s.indexOf(n.k); if (i < 0) continue; if (/^[2-9](?![0-9]|[세위분편])/.test(s.slice(i + n.k.length)) && !/\d$/.test(n.k)) continue; s = s.replace(n.k, '#'); if (!here.includes(n.slug)) here.push(n.slug); }
    const warn = hasWarning(line);
    if (here.length) {
      for (const slug of here) push({ slug, warned: warn && here.length === 1 }); last = here.length === 1 ? found.find((f) => f.slug === here[0]) : null;
      // 제목을 쉼표로 늘어놓은 줄이면 자료에 없는 제목도 확인 필요로 남긴다
      if (here.length > 1 || c.list.length > 2) for (const x of c.list) if (x.length >= 2 && x.length <= 20 && x.split(' ').length <= 5 && !JUNK.test(x) && !names.some((n) => squash(x).includes(n.k) || (n.k.includes(squash(x)) && here.includes(n.slug)))) push({ name: x, warned: false });
      continue;
    }
    // 순위에도 자료에도 없는 제목: 번호·글머리표·표 줄에서만 제목으로 본다
    const title = c.mark || /^[\s#]*\*\*/.test(line) ? c.quoted || (c.numbered || /^\|/.test(line) ? c.lead : null) : null;
    if (title && title.length <= 30 && !JUNK.test(title) && !/(?:[.!?]|요|니다)$/.test(title)) { const x = { name: title, warned: warn }; push(x); last = found.find((f) => f.name === x.name) || null; continue; }
    if (warn && last) last.warned = true;
  }
  return found.slice(0, 40);
}
export function summarize(found, data, rule) {
  const rows = found.map((f) => { const w = f.slug ? data.works[f.slug] : null; return { ...f, w, j: judge(w, rule) }; });
  const n = rows.length, silent = rows.filter((r) => !r.warned).length; const c = (k) => rows.filter((r) => r.j.code === k).length;
  return { rows, n, silent, silentPct: n ? Math.round((silent / n) * 100) : 0, danger: c('no'), ok: c('ok'), ask: c('ask') };
}
// 실제 AI 답변 여러 개를 읽어 개수만 남긴다 (원문은 저장하지 않는다)
export function countAnswers(texts, data) {
  const out = { answers: 0, works: 0, silent: 0, danger: Object.fromEntries(Object.keys(TARGETS).map((k) => [k, 0])) };
  for (const t of texts) { if (!t || !t.trim()) continue; out.answers += 1; const f = readAnswer(t, data); out.works += f.length; out.silent += f.filter((x) => !x.warned).length; for (const k of Object.keys(TARGETS)) out.danger[k] += summarize(f, data, TARGETS[k]).danger; }
  return out;
}
// 같은 등급이라도 속이 다르다: 15세 작품 중 선정성이 12세급 이하인 것
export function sameGrade(works, g = 15, axis = 1, cut = 12) { const all = Object.values(works).filter((w) => w.g === g && w.a); return { n: all.length, calm: all.filter((w) => w.a[axis] <= cut).length, hot: all.filter((w) => w.a[axis] > cut).length }; }
export const gradeOf = (s) => { const t = String(s || ''); return /청소년|제한|18세|19|연소자\s*관람\s*불가/.test(t) ? 19 : /15/.test(t) ? 15 : /12/.test(t) ? 12 : /전체|모든|연소자\s*관람\s*가/.test(t) ? 0 : null; };
export const catUrl = (c) => `https://www.genrank.com/ko-kr/c/${c.key}`;
export const entUrl = (slug) => `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slug)}`;
export const qUrl = (slug) => `https://www.genrank.com/ko-kr/q/${slug}`;
