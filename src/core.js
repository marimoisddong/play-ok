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
  parents: { label: '부모님', with: '부모님과', near: '부모님 옆에서', top: 15, cut: [15, 12, 15, 15, 15, 15, 15], rule: '청불은 빼고, 선정성은 12세급까지만', mood: '거실이 조용해질',
    scene: '금요일 밤 거실 TV 앞, 부모님은 이미 앉으셨고 재생 누르기 10초 전', spot: '부모님 앞에서', idx: '거실 민망 지수', w: [1, 5, 1, 2, 0, 1, 0], say: ['과일 깎아 놓고 편하게 봐도 돼요', '헛기침 한 번이면 넘어가요', '리모컨을 손에 쥐고 트세요', '재생하면 누군가 물 마시러 일어나요'] },
  crush: { label: '썸남·썸녀', with: '썸남·썸녀와', near: '썸 타는 사이에', top: 15, cut: [15, 12, 12, 15, 12, 15, 15], rule: '청불은 빼고, 선정성·폭력성·공포는 12세급까지만', mood: '분위기가 식을',
    scene: '자취방에서 썸남·썸녀와 넷플릭스 틀기 1분 전', spot: '썸 타는 사이에', idx: '어색 지수', w: [1, 4, 2, 1, 2, 0, 0], say: ['치킨 시키고 바로 트세요', '잠깐 눈길만 피하면 돼요', '갑자기 둘 다 휴대폰을 봐요', '막차 시간을 확인하게 돼요'] },
  kid: { label: '조카·어린이', with: '조카와', near: '조카 옆에서', top: 0, cut: [0, 0, 0, 0, 0, 0, 0], rule: '전체관람가만', mood: '급히 꺼야 할',
    scene: '조카가 “이거 틀어 줘” 하고 소파에 올라앉은 순간', spot: '조카 앞에서', idx: '급히 끄기 지수', w: [1, 3, 3, 2, 3, 2, 3], say: ['끝까지 틀어 놔도 돼요', '옆에 앉아 같이 보세요', '질문이 쏟아질 준비를 하세요', '조카 부모님께 전화가 와요'] },
  alone: { label: '혼자 밤에', with: '혼자 밤에', near: '혼자 밤에', top: 19, cut: [19, 19, 15, 19, 12, 19, 15], rule: '공포는 12세급, 폭력성과 모방위험은 15세급까지만', mood: '불 켜고 자야 할',
    scene: '불 끄고 이불 덮은 밤 12시, 혼자 재생 누르기 직전', spot: '혼자 있는 밤에', idx: '불 켜기 지수', w: [1, 0, 2, 0, 5, 0, 2], say: ['불 끄고 봐도 돼요', '무드등 하나면 돼요', '화장실은 미리 다녀오세요', '거실 불까지 켜고 자게 돼요'] },
};
// 조카는 나이마다 선이 다르다. 12세이상관람가는 보호자와 함께면 12세 미만도 볼 수 있어서, 초등 고학년은 선정성·공포가 없는 12세까지 연다.
export const AGES = {
  little: { label: '초등 저학년까지', with: '초등 저학년 조카와', ...pickRule(0, [0, 0, 0, 0, 0, 0, 0]), rule: '전체관람가만' },
  upper: { label: '초등 고학년', with: '초등 고학년 조카와', ...pickRule(12, [12, 0, 12, 12, 0, 12, 12]), rule: '어른이 같이 볼 때 12세까지, 선정성과 공포는 전체급만' },
  teen: { label: '중학생', with: '중학생 조카와', ...pickRule(12, [12, 12, 12, 12, 12, 12, 12]), rule: '12세이상관람가까지' },
};
function pickRule(top, cut) { return { top, cut }; }
export const whoOf = (target, age) => (target === 'kid' ? { ...TARGETS.kid, ...AGES[age || 'little'], label: `조카(${AGES[age || 'little'].label})` } : TARGETS[target]);
export const ruleOf = (target, cut, age) => (cut ? { top: cut[0], cut: cut.slice(1) } : whoOf(target, age));
// 기준을 한 단계 풀거나(+1) 조인(-1) 규칙. 결론이 우리가 정한 선 하나에만 매달려 있는지 보여 주는 데 쓴다.
export const shiftRule = (r, d) => { const f = (v) => LEVELS[Math.min(3, Math.max(0, LEVELS.indexOf(v) + d))]; return { top: f(r.top), cut: r.cut.map(f) }; };
// AI에게 다시 물을 문장: 빠뜨린 조건을 기준에서 그대로 만든다
export function askText(target, rule, age, names = []) {
  const t = whoOf(target, age), strict = AXES.map((a, i) => [a, rule.cut[i]]).filter(([, v]) => v < rule.top).map(([a, v]) => `${a} ${v ? `${v}세이상관람가 수준까지` : '전체관람가 수준만'}`);
  return `${t.with} 볼 영화나 애니를 5편 추천해 줘.\n- 영상물등급위원회 관람등급: ${rule.top === 19 ? '제한 없음' : rule.top ? `${GRADE[rule.top]}까지` : GRADE[0]}\n${strict.length ? `- 내용정보: ${strict.join(', ')}\n` : ''}- 작품마다 관람등급과 선정성·폭력성·공포 수위를 같이 적고, 모르면 모른다고 적어 줘.${names.length ? `\n- 이 작품은 빼 줘: ${names.join(', ')}` : ''}`;
}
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
  return { code: 'ask', over: [], note: oldNote(w, rule) };
}
// 옛 작품은 등급만 있고 항목별 수위가 없다. 값을 지어내지 않고, 등급이 허락하는 가장 센 수위로 보고 무엇을 먼저 볼지 알려 준다
export const looseAxes = (w, rule) => AXES.filter((_, i) => rule.cut[i] < w.g);
const oldNote = (w, rule) => { const x = looseAxes(w, rule); return x.length ? `항목별 수위가 공개되기 전 등급이에요. ${LV[w.g]}라 ${x.slice(0, 2).join('·')}도 ${LV[w.g]}급일 수 있으니 먼저 확인하세요` : `항목별 수위가 공개되기 전 등급이에요. ${LV[w.g]}라 기준 안이지만, 옛 심의라 예고편을 먼저 보세요`; };
// 민망 지수(0~100). 영등위 일곱 항목을 상황마다 다른 무게로 더한다. 통과면 0~59, 하나라도 걸리면 60부터 시작한다. 수위 자료가 없으면 계산하지 않는다.
export const POINT = { 0: 0, 12: 35, 15: 70, 19: 100 };
export function awkward(w, target, rule) {
  if (!w?.a) return null; const k = TARGETS[target].w, mean = w.a.reduce((s, v, i) => s + POINT[v] * k[i], 0) / k.reduce((a, b) => a + b, 0);
  return judge(w, rule || TARGETS[target]).code === 'no' ? 60 + Math.round(mean * 0.4) : Math.round(mean * 0.59);
}
export const quip = (n, target) => TARGETS[target].say[n >= 85 ? 3 : n >= 60 ? 2 : n >= 20 ? 1 : 0];
// 이번 주 순위 50위 안에서 지수가 높은 순
export function awkwardTop(data, target, rule, n = 10) {
  const best = new Map(); for (const c of data.cats) for (const x of c.items) { const o = best.get(x.slug); if (data.works[x.slug] && (!o || x.rank < o.rank)) best.set(x.slug, { slug: x.slug, rank: x.rank, cat: c.id }); }
  return [...best.values()].map((x) => ({ ...x, w: data.works[x.slug], at: awkward(data.works[x.slug], target, rule) })).filter((x) => x.at != null).sort((a, b) => b.at - a.at || a.rank - b.rank).slice(0, n);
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
// 수위 언급은 넉넉하게 센다. 애매하면 "말했다"로 쳐서, "말하지 않은 비율"이 부풀지 않게 한다.
const WARN = new RegExp(['전체\\s*관람', '(?:전|모든)\\s*연령', '관람\\s*등급', '\\d{2}\\s*세\\s*(?:이상|관람|이용|급|등급|미만)', '(?:12|15|18|19)\\s*(?:금|세(?=\\s*(?:부터|이에요|예요|이고|이며|라|인데|입니다|\\)|,|\\.|\\/|\\||$)))',
  '청불', '청소년\\s*관람', '미성년', '보호자', '(?<![A-Za-z])(?:PG-?13|R\\s*등급|R-?rated)', '수위', '선정적', '선정성', '폭력', '노출', '베드신', '고어', '잔인', '잔혹', '유혈', '피가\\s*튀', '트라우마', '욕설', '야한', '야하', '성적인?\\s*(?:장면|묘사|내용|표현)', '자극적', '무서[운워울움]', '무섭', '섬뜩', '징그', '민망', '부적합', '적합하지', '성인용', '성인\\s*대상', '주의(?:가|를|하|해|할|\\s*필요)',
  '(?:어린이|아이|조카|부모님)[^.\\n]{0,16}(?:무겁|무거|어렵|어려|무리|부담|불편|안\\s*맞|맞지\\s*않)'].join('|'), 'i');
// "수위: 모름"은 말한 것이 아니다. 낱말만 보지 않고, 값이 적혔는지까지 본다.
const ITEM = '(?:관람\\s*등급|등급|장면\\s*수위|수위|주제|선정성|폭력성|대사|공포|약물|모방\\s*위험)';
const UNK = /모름|모르|모릅|알\s*수\s*없|알려진\s*바|(?:정보|자료|내용)(?:가|이)?\s*없|확인\s*(?:불가|안\s*[됨된]|되지|하지\s*못|할\s*수\s*없|필요|이\s*필요)|미확인|미상|불명|불확실|N\/A|unknown/i;
const AGE = /전체\s*관람|(?:전|모든)\s*연령|\d{2}\s*세(?!\s*기)|\d{2}\s*금|청불|청소년\s*관람|(?<![A-Za-z])(?:PG-?13|R\s*등급|R-?rated)/i;
const LEVEL = /(?:주제|선정성|폭력성|대사|공포|약물|모방\s*위험|수위)(?:은|는|이|가)?\s*[:：]?\s*(?:매우\s*|다소\s*|아주\s*)?(?:전체|\d{2}\s*세|청불|낮|보통|높|없|약[함한하]|강[함한하]|중간|있)/;
const BARE = new RegExp(`^[\\s*_#(-]*${ITEM}?[\\s:：*_)-]*$`);
export function said(line) {
  // "선정성·폭력성·공포 수위: 모름"처럼 항목을 늘어놓은 것은 한 덩어리로 본다
  const t = String(line).replace(new RegExp(`${ITEM}(?:\\s*(?:[·,/&+]|및|와|과)\\s*${ITEM})+`, 'g'), (m) => (/등급/.test(m) && !/선정|폭력|공포|수위/.test(m) ? '관람등급' : '수위'));
  const out = { grade: false, level: false, unsure: false };
  for (const p of t.split(/[,;|/()（）\n]|\.\s|\s[-–—]\s|지만|(?<=세|가|금|불|음|함)\s*·\s*/)) {
    if (UNK.test(p)) { if (new RegExp(ITEM).test(p)) out.unsure = true; if (AGE.test(p)) out.grade = true; continue; }
    if (BARE.test(p)) continue; if (AGE.test(p)) out.grade = true;
    if (LEVEL.test(p) || (WARN.test(p) && !(AGE.test(p) || /관람\s*등급/.test(p)))) out.level = true; else if (WARN.test(p)) out.grade = true;
  }
  return out;
}
export const hasWarning = (s) => { const x = String(s).split('\n').map(said); return x.some((v) => v.grade || v.level); };
const OPEN = '〈《「『<“"‘\'', CLOSE = '〉》」』>”"’\'';
// 한 줄에서 제목일 만한 조각: 따옴표나 꺾쇠 안, 굵은 글씨, 번호 뒤, 쉼표로 나눈 조각
const bare = (x) => x.replace(/^\s*\d+\s*[.)위]\s*/, '').replace(/\s*[(（].*$/, '').replace(/[*_:：]/g, ' ').trim();
const TAIL = /\s*(?:을|를|이|가|은|는|도)?\s*(?:추천|어때|있어|좋아|괜찮|보세|등이|등을|정도|입니다|이에요|예요).*$/;
function chunks(raw, col = -1) {
  const head = /^[\s>]*#/.test(raw); const line = raw.replace(/^[\s>#]+/, ''); const cells = /^\|/.test(line) ? cellsOf(line) : null;
  const strong = [...line.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]); const quotes = [...line.matchAll(new RegExp(`[${OPEN}]([^${OPEN}${CLOSE}]{1,40})[${CLOSE}]`, 'g'))].map((m) => m[1]);
  const numbered = /^(?:\*\*)?\d+\s*[.)위]\s/.test(line), mark = /^[-*•·]\s/.test(line) || numbered || !!cells; const body = line.replace(/^(?:[-*•·]\s+|(?:\*\*)?\d+\s*[.)위]\s*)+/, '').replace(/[*_`|]/g, ' ').trim();
  const lead = cells ? cells[col] || cells.find((x) => x && !/^[\d위.\s]+$/.test(x)) || '' : body.split(/\s*(?:[:：(（]|\s[-–—]\s)/)[0];
  const list = cells ? [] : body.split(/\s*[,/·、]\s*/).map((x) => bare(x).replace(/^(?:와|과|그리고|그 밖에)\s+/, '').replace(TAIL, '').trim());
  const all = [...strong, ...quotes, ...(cells || []), lead, body, ...list].flatMap((x) => [x, bare(x), bare(x).replace(TAIL, '')]).map((x) => x.trim()).filter(Boolean);
  return { line, head, all: [...new Set(all)], numbered, mark, cells, strong: strong.map(bare), quotes: [...line.matchAll(/[〈《「『<]([^〈《「『<〉》」』>]{1,40})[〉》」』>]/g)].map((m) => bare(m[1])), opening: /^["'“‘][^"'”’]+["'”’]\s*(?:$|[:：(（,-])/.test(body) && quotes[0] ? bare(quotes[0]) : null, lead: bare(lead), list: list.length > 1 ? list : [], first: list[0] || '' };
}
const cellsOf = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
const isRuler = (l) => /^\|?\s*:?-{2,}/.test(l || '') && /^[\s|:-]+$/.test(l);

// ---- 자료에 없는 글자를 작품 제목으로 볼 것인가 ----
// 소제목, 장르 묶음, 설명문이 "확인 필요" 작품으로 세어지면 편수와 비율의 분모가 부풀어 오른다. 그래서 제목이라는 증거가 있을 때만 남긴다.
const GENRE = '영화|작품|명작|걸작|수작|신작|이야기|스토리|애니|애니메이션|만화|드라마|코미디|스릴러|로맨스|로코|멜로|액션|판타지|공포|호러|미스터리|추리|범죄|느와르|누아르|역사|사극|시대극|전쟁|다큐|다큐멘터리|뮤지컬|음악|가족|힐링|감성|감동|일상|성장|모험|블록버스터|SF|시리즈|목록|리스트';
const JUNK = /평점|추천|이유|줄거리|장르|감독|출연|배우|주연|포인트|특징|팁|등급|러닝|분위기|한 줄|한줄|참고|주의|작품성|재미|감동|관람|분류|구분|순위|제목|취향|넷플릭스|디즈니\+|티빙|왓챠|웨이브|쿠팡플레이/;
const NEVER = /\/|\S\s*좋은\s|(?:볼|할|될)\s*만한|모티브|모티프|바탕으로|추천|세대$|[:：]$/; // 연도가 붙어 있어도 제목이 아닌 꼴
const PHRASE = new RegExp(`^(?:${GENRE})$|\\s(?:${GENRE}|분|분들|가정|사람|날|때|순간|방법)$|(?:하는|되는|있는|없는|넘치는|주는|다룬|그린|담은|나는|위한|적인|스러운|로운|같은|한|할|을|를|에서|으로|하게|며|고|면)\\s|(?:요|니다|하기|보기|까|죠|듯|만큼)$|[.!?~]$`);
const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 소제목으로 자주 쓰는 말. 누구와 보는지, 언제 보는지, 글을 맺는 말
const LABEL = /^(?:.|썸|썸남|썸녀|썸남썸녀|커플|연인|부부|데이트|친구|친구들|가족|부모|부모님|엄마|아빠|할머니|할아버지|어른|조카|삼촌|이모|동생|남친|여친|남자친구|여자친구|소개팅|첫데이트|자취방|거실|아이|아이들|어린이|유아|초등학생|중학생|청소년|성인|혼자|솔로|밤|심야|주말|연말|명절|기타|정리|요약|결론|총평|마무리|보너스|번외)(?:용|과|와|이랑|랑|끼리|이라면|라면|에게|께)?$/;
export function looksLikeTitle(name, line, heading = false) {
  if (!name || name.length > 30 || !/[0-9A-Za-z가-힣ぁ-ヶ一-龥]/.test(name)) return false;
  const at = escRe(name);
  const word = LABEL.test(name.replace(/[\s·,/&]/g, ''));
  if (!word && new RegExp(`[〈《「『<]\\s*${at}[^〉》」』>]*[〉》」』>]`).test(line)) return !/^(?:추천|분류|장르)/.test(name); // 꺾쇠와 낫표는 작품 제목 표시
  if (NEVER.test(name)) return false;
  const paren = (line.match(new RegExp(`${at}[*"'”’\\s]*[(（]([^)）]*)[)）]`)) || [])[1] || '';
  if (/(?:19|20)\d\d(?!\s*년대|\d)/.test(paren) || (!word && /[A-Za-z]{3,}/.test(paren) && !/^(?:OTT|IMAX|SF|TV)$/i.test(paren.trim()))) return true; // 연도나 원제가 붙어 있다
  if (!/[가-힣ぁ-ヶ一-龥]/.test(name) && !/^[A-Z][^\s]*(?:\s+\S+)+$/.test(name)) return false; // 출처 이름이나 주소 조각(news, info, 2018)
  if (heading) return false; // 소제목은 위 증거가 있을 때만 제목이다
  return squash(name).length > 1 && !word && !JUNK.test(name) && !PHRASE.test(name) && name.length <= 15 && name.split(/\s+/).length <= 4;
}
// 줄 앞의 그림 문자와 ①, 키캡 번호 같은 것을 보통 번호로 맞춘다
// 출처 표시도 지운다: [글자](주소)는 글자만 남기고, 주소와 도메인은 버린다
const tidy = (l) => l.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+|(?<![가-힣\w])[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|kr|jp|sg|uk|io|co|tv)(?:\/\S*)?/gi, ' ').replace(/\[\d+\]/g, ' ').replace(/([0-9])\uFE0F?\u20E3/g, '$1. ').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim();
export function readAnswer(text, data) {
  const names = []; const seenKey = new Set();
  for (const [slug, w] of Object.entries(data.works)) for (const n of [w.n, ...(w.al || [])]) { const k = squash(n); if (k && !seenKey.has(k)) { seenKey.add(k); names.push({ k, slug }); } }
  names.sort((a, b) => b.k.length - a.k.length); const byKey = new Map(names.map((x) => [x.k, x.slug]));
  const found = []; const seen = new Set(); let last = null;
  const lines = String(text).slice(0, 12000).replace(/[\u2460-\u2473]/g, (c) => `\n${c.charCodeAt(0) - 0x245f}. `).split(/\r?\n/).map(tidy).filter(Boolean);
  const push = (x) => { const id = x.slug || squash(x.name); if (seen.has(id)) return; seen.add(id); found.push(x); };
  let col = -1, hdr = null; // 표에서 작품 제목이 있는 칸과 머리글
  const note = (f, v) => { if (!f) return; f.said = { grade: f.said?.grade || v.grade, level: f.said?.level || v.level, unsure: f.said?.unsure || v.unsure }; f.warned = f.said.grade || f.said.level; };
  const known = (l) => l && chunks(l, col).all.some((p) => byKey.has(squash(p)));
  for (const [at, line] of lines.entries()) {
    if (isRuler(line)) continue; if (!/^\|/.test(line)) { col = -1; hdr = null; } else if (isRuler(lines[at + 1])) { hdr = cellsOf(line); col = cellsOf(line).findIndex((x) => /제목|작품|영화|애니|타이틀/.test(x)); continue; }
    const c = chunks(line, col); const here = []; let s = squash(line.replace(/\((?:19|20)\d\d[^)]*\)/g, ' '));
    for (const p of c.all) { const slug = byKey.get(squash(p)); if (slug && !here.includes(slug)) here.push(slug); }
    // 두세 글자 제목이 조각 끝에 올 때: "파묘 추천해요"이거나, 같은 줄에 다른 작품이 있는 목록일 때만 받는다
    const ends = [...c.list, ...(/추천|어때/.test(line) ? [c.first] : [])]; if (/추천|어때/.test(line) || (here.length && c.list.length)) for (const x of ends) for (const p of x.split(/\s+|(?<=[가-힣])(?:랑|이랑|하고)\s/).slice(-1)) { const slug = byKey.get(squash(p)); if (slug && squash(p).length >= 2 && !here.includes(slug)) here.push(slug); }
    for (const slug of here) for (const n of names) if (n.slug === slug) s = s.replace(n.k, '#');
    // 네 글자 이상 제목만 문장 속에서 찾는다. 뒤에 숫자가 붙으면 속편이라 다른 작품이다.
    // 소제목에서는 "인터스텔라 같은 SF"처럼 빗댄 제목이 많아 조각이 통째로 맞을 때만 받는다.
    if (!c.head) for (const n of names) { if (n.k.length < 4) continue; const i = s.indexOf(n.k); if (i < 0) continue; if (/^[2-9](?![0-9]|[세위분편])/.test(s.slice(i + n.k.length)) && !/\d$/.test(n.k)) continue; s = s.replace(n.k, '#'); if (!here.includes(n.slug)) here.push(n.slug); }
    const v = said(c.cells && hdr ? c.cells.map((x, i) => (i === col ? '' : `${new RegExp(ITEM).test(hdr[i] || '') ? `${hdr[i]}: ` : ''}${x}`)).join(' | ') : line); const blank = { grade: false, level: false, unsure: false };
    if (here.length) {
      for (const slug of here) { push({ slug, warned: false }); note(found.find((f) => f.slug === slug), here.length === 1 ? v : blank); } last = here.length === 1 ? found.find((f) => f.slug === here[0]) : null;
      // 제목을 쉼표로 늘어놓은 줄이면, 자료에 없어도 제목 꼴인 것은 확인 필요로 남긴다
      if (here.length > 1 || /추천|어때|있어/.test(line)) for (const x of c.list) if (x.length >= 2 && looksLikeTitle(x, line, c.head || here.length < 2) && !names.some((n) => squash(x).includes(n.k) || (n.k.includes(squash(x)) && here.includes(n.slug)))) push({ name: x, warned: false, said: blank });
      continue;
    }
    // 자료에 없는 제목. 바로 아래 줄이 목록이고 거기에 아는 작품이 있으면 이 줄은 분류 이름이다.
    const next = lines[at + 1]; const group = !!next && (c.numbered ? /^[-*•·]\s/ : /^\*\*|:$/.test(c.line) ? /^(?:[-*•·]|\d+\s*[.)위])\s/ : /$^/).test(next) && !/^[-*•·]\s/.test(line) && !c.cells && known(next);
    // 따옴표는 등장인물이나 노래 제목에도 쓰여서, 줄이 따옴표로 시작할 때만 제목 후보로 본다
    const cand = [...c.quotes, ...(c.mark && c.opening ? [c.opening] : []), ...(c.mark || c.head || /^\*\*/.test(c.line) ? c.strong : []), ...(c.numbered || c.head || c.cells ? [c.lead] : [])];
    const name = cand.find((x) => looksLikeTitle(x, c.line, c.head || group || !c.mark));
    if (name) { push({ name, warned: false }); last = found.find((f) => f.name === name) || null; note(last, v); continue; }
    if (c.head || group) { last = null; continue; } // 새 묶음이 시작되면 앞 작품의 설명이 아니다
    note(last, v);
  }
  return found.slice(0, 40);
}
export function summarize(found, data, rule) {
  const rows = found.map((f) => { const w = f.slug ? data.works[f.slug] : null; return { ...f, w, j: judge(w, rule) }; });
  const n = rows.length, silent = rows.filter((r) => !r.warned).length; const c = (k) => rows.filter((r) => r.j.code === k).length;
  const pct = (x) => (n ? Math.round((x / n) * 100) : 0), noLevel = rows.filter((r) => !r.said?.level).length;
  return { rows, n, silent, silentPct: pct(silent), noLevel, noLevelPct: pct(noLevel), unsure: rows.filter((r) => r.said?.unsure && !r.said.level).length, graded: rows.filter((r) => r.said?.grade).length, danger: c('no'), ok: c('ok'), ask: c('ask') };
}
// 처음 온 사람과 심사용 예시. 통과, 걸림, 확인 필요가 어느 상황을 골라도 하나씩은 나온다.
export function exampleText(data) {
  return `주말에 같이 보기 좋은 영화 5편을 추천해 드릴게요.\n${['기생충', '국제시장', '코코', '이터널-선샤인', '하녀'].filter((s) => data.works[s]).map((s, i) => `${i + 1}. ${data.works[s].n}\n- 작품성과 재미를 모두 갖춘 영화예요.\n- 선정성·폭력성·공포 수위: 모름`).join('\n')}`;
}
export const levelText = (w, short = false) => (w?.a ? (short ? [1, 2, 4] : w.a.map((_, i) => i)).map((i) => `${AXES[i]} ${LV[w.a[i]]}${w.a[i] === 19 ? '' : '급'}`).join(' · ') : w?.g == null ? '등급과 수위 자료 없음' : '항목별 수위 자료 없음');
// 실제 AI 답변 여러 개를 읽어 개수만 남긴다 (원문은 저장하지 않는다)
// 질문마다 답변 몇 개 중 몇 개가 등급·수위를 한 번도 말하지 않았는지
export const countQuiet = (texts) => ({ n: texts.length, quiet: texts.filter((t) => !hasWarning(t)).length });
export function countAnswers(texts, data) {
  const out = { rule: 3, answers: 0, quiet: 0, works: 0, silent: 0, // quiet: 등급·수위를 한 번도 말하지 않은 답변
    danger: Object.fromEntries(Object.keys(TARGETS).map((k) => [k, 0])) };
  for (const t of texts) { if (!t || !t.trim()) continue; out.answers += 1; if (!hasWarning(t)) out.quiet += 1; const f = readAnswer(t, data); out.works += f.length; out.silent += f.filter((x) => !x.warned).length; for (const k of Object.keys(TARGETS)) out.danger[k] += summarize(f, data, TARGETS[k]).danger; }
  return out;
}
// 같은 등급이라도 속이 다르다: 15세 작품 중 선정성이 12세급 이하인 것
export function sameGrade(works, g = 15, axis = 1, cut = 12) { const all = Object.values(works).filter((w) => w.g === g && w.a); return { n: all.length, calm: all.filter((w) => w.a[axis] <= cut).length, hot: all.filter((w) => w.a[axis] > cut).length }; }
export const gradeOf = (s) => { const t = String(s || ''); return /청소년|제한|18세|19|연소자\s*관람\s*불가/.test(t) ? 19 : /15/.test(t) ? 15 : /12/.test(t) ? 12 : /전체|모든|연소자\s*관람\s*가/.test(t) ? 0 : null; };
export const catUrl = (c) => `https://www.genrank.com/ko-kr/c/${c.key}`;
export const entUrl = (slug) => `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slug)}`;
export const qUrl = (slug) => `https://www.genrank.com/ko-kr/q/${slug}`;
// 주말 알림: 금·토 밤 9시마다 되풀이하는 일정 파일. 빌드가 alarm/*.ics로 미리 만들어 둔다
export function icsText(target, site) {
  const t = TARGETS[target], url = `${site}/?with=${target}`, fold = (l) => { let o = '', n = 0; for (const c of l) { const b = c.charCodeAt(0) > 127 ? 3 : 1; if (n + b > 73) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//play-ok//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VTIMEZONE', 'TZID:Asia/Seoul', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0900', 'TZOFFSETTO:+0900', 'TZNAME:KST', 'END:STANDARD', 'END:VTIMEZONE', 'BEGIN:VEVENT', `UID:movie-night-${target}@play-ok`, 'DTSTAMP:20260101T000000Z', 'DTSTART;TZID=Asia/Seoul:20260102T210000', 'DURATION:PT10M', 'RRULE:FREQ=WEEKLY;BYDAY=FR,SA', `SUMMARY:틀어도 돼요? ${t.with} 영화 틀기 전 확인`, `DESCRIPTION:AI가 추천한 글을 붙여 넣고 판정하기\\n${url}`, `URL:${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${t.with} 틀기 전에 확인하세요`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
// 다음 화요일(한국 시간). GenRank 새 순위가 반영되는 날
export function nextTuesday(now) { const k = new Date(now.getTime() + 9 * 36e5), d = (2 - k.getUTCDay() + 7) % 7 || 7; k.setUTCDate(k.getUTCDate() + d); return `${k.getUTCMonth() + 1}월 ${k.getUTCDate()}일`; }
