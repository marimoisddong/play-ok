// 상태를 HTML 문자열로 바꾼다. 빌드(미리 그리기)와 브라우저가 같은 함수를 쓴다.
import { AXES, WHY, LEVELS, LV, GRADE, CATS, TARGETS, AGES, whoOf, shiftRule, askText, levelText, ruleOf, judge, reason, firstPass, dropRate, alternatives, summarize, sameGrade, catUrl, entUrl, qUrl } from './core.js';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PATHS = { ok: '<circle cx="12" cy="12" r="9"/><path d="M7.500 12.500l3 3 6-6.500"/>', no: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M8.500 8.500l7 7M15.500 8.500l-7 7"/>', ask: '<path d="M12 3.500L22 20.500H2z"/><path d="M12 10v5M12 17.500v.5"/>', out: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', save: '<path d="M12 4v11M7 10.500l5 5 5-5M4 20h16"/>', link: '<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>' };
export const icon = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PATHS[k]}</svg>`;
export const ext = (u, t, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(u)}" target="_blank" rel="noopener">${t}${icon('out')}</a>`;
export const SAY = { ok: '틀어도 돼요', no: '틀지 마세요', ask: '확인 필요' };
export const catOf = (id) => CATS.find((c) => c.id === id);
export const weekLine = (data, link) => `<p class="src">측정 주: ${data.week} 주차 · 출처 ${link || ext('https://www.genrank.com/ko-kr', 'GenRank.com')}</p>`;
const page = (st, path) => `${st.root || './'}${path}`;
export const workUrl = (st, slug) => page(st, `m/${encodeURIComponent(slug)}/`);
const sourceName = (w) => (w.s === 'kobis' ? 'KOBIS' : '영상물등급위원회');

export const targetPicker = (st) => `<fieldset id="who"><legend>오늘 누구랑 보나요?</legend><div class="who">${Object.entries(TARGETS).map(([k, t]) => `<label><input type="radio" name="with" value="${k}"${st.with === k ? ' checked' : ''}><span>${t.label}</span></label>`).join('')}</div></fieldset><fieldset id="ages"${st.with === 'kid' ? '' : ' hidden'}><legend>조카는 몇 살쯤이에요?</legend><div class="who three">${Object.entries(AGES).map(([k, a]) => `<label><input type="radio" name="age" value="${k}"${(st.age || 'little') === k ? ' checked' : ''}><span>${a.label}</span></label>`).join('')}</div></fieldset>`;

// 필름 한 줄에 10컷: 1위부터 50위까지, 첫 통과 자리까지가 한눈에 보인다
export function filmSvg(cat, data, rule) {
  const by = new Map(firstPass(cat, data.works, rule).rows.map((r) => [r.rank, r])); const f = firstPass(cat, data.works, rule).hit; const C = 34, H = 44, rows = Math.ceil(cat.items.length / 10); let o = '';
  for (let y = 0; y < rows; y++) { const Y = y * (H + 14); o += `<rect class="reel" x="0" y="${Y}" width="352" height="${H + 10}" rx="3"/>`; for (let k = 0; k < 25; k++) o += `<rect class="hole" x="${4 + k * 14}" y="${Y + 2}" width="6" height="3" rx="1"/><rect class="hole" x="${4 + k * 14}" y="${Y + H + 5}" width="6" height="3" rx="1"/>`; }
  for (const it of cat.items) {
    const i = it.rank - 1, x = 6 + (i % 10) * C, y = Math.floor(i / 10) * (H + 14) + 8, r = by.get(it.rank), code = r ? r.j.code : 'none', hit = f && f.rank === it.rank;
    const mark = { no: `<path class="mk" d="M${x + 11} ${y + 19}l10 10M${x + 21} ${y + 19}l-10 10"/>`, ok: `<path class="mk" d="M${x + 9} ${y + 24}l5 5 9-10"/>`, ask: `<path class="mk" d="M${x + 12} ${y + 24}h8"/>`, none: '' }[code];
    o += `<g class="${code}${hit ? ' hit' : ''}"><rect x="${x}" y="${y}" width="${C - 2}" height="${H - 6}" rx="2"/><text x="${x + 16}" y="${y + 13}" text-anchor="middle">${it.rank}</text>${mark}</g>`;
  }
  return `<svg class="film" viewBox="0 0 352 ${rows * (H + 14) - 4}" role="img" aria-label="1위부터 ${cat.items.length}위까지 판정. 통과 ${[...by.values()].filter((r) => r.j.code === 'ok').map((r) => `${r.rank}위`).join(', ') || '없음'}">${o}</svg>`;
}
export function factView(st, data) {
  const cat = data.cats.find((c) => c.id === st.cat), t = whoOf(st.with, st.age), rule = ruleOf(st.with, st.cut, st.age), r = dropRate(cat, data.works, rule), h = r.hit;
  const lead = h ? `${catOf(st.cat).label} 순위에서는 <b class="${h.rank === 1 ? 'g' : ''}">${h.rank}위</b>가 첫 통과작` : `${catOf(st.cat).label} 순위 50위 안에는 통과작이 없어요`;
  return `<h2>${lead}</h2><p>${h ? `${esc(t.with)} 볼 첫 작품은 <a href="${workUrl(st, h.slug)}">${esc(h.w.n)}</a>. ` : ''}누구와 볼지 묻지 않고 AI가 많이 꼽은 순서예요. 위에서부터 고르면 몇 편을 건너뛰어야 하는지 보여 줘요.</p>
<div class="catrow"><label for="cat">분야</label><select id="cat">${CATS.map((c) => `<option value="${c.id}"${c.id === st.cat ? ' selected' : ''}>${c.label}</option>`).join('')}</select></div>
${filmSvg(cat, data, rule)}<p class="key"><span class="no">${icon('no')}걸림 ${r.no}</span><span class="ok">${icon('ok')}통과 ${r.ok}</span><span class="ask">${icon('ask')}확인 필요 ${r.ask}</span></p>
<p class="src">측정 주: ${data.week} 주차 · 순위 ${ext(catUrl(catOf(st.cat)), 'GenRank.com')} · 등급 ${ext('https://www.kmrb.or.kr/main/gd/grade/selectGradeList.do?category=MV&mi=1090', '영상물등급위원회')} ${data.checkedAt} 확인</p>`;
}
// 등급만으로는 안 보이는 것: 항목 일곱 개를 심의표로
export function axisView(w, rule) {
  if (!w.a) return `<p class="hint">${w.g == null ? '영등위 등급을 찾지 못했어요. 틀기 전에 직접 확인하세요.' : `${GRADE[w.g]} 등급만 확인했어요. ${w.s === 'kobis' ? '영등위 온라인 자료가 2009년부터라' : ''} 항목별 수위는 공개 자료에서 찾지 못했어요.`}</p>`;
  return `<p class="lvtext">${levelText(w)}</p><table class="axis"><thead><tr><th scope="col">항목</th>${LEVELS.map((l) => `<th scope="col">${LV[l]}</th>`).join('')}</tr></thead><tbody>${w.a.map((v, i) => { const bad = rule && v > rule.cut[i]; return `<tr class="${bad ? 'over' : ''}"><th scope="row">${AXES[i]}</th>${LEVELS.map((l) => `<td class="${l <= v ? 'on' : ''}${rule && l === rule.cut[i] ? ' cut' : ''}">${l === v ? `<span>${LV[l]}${bad ? ' 넘음' : ''}</span>` : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table>${rule ? '<p class="hint">세로 굵은 선이 통과 기준이에요. 선을 넘은 항목이 빨간색이에요.</p>' : ''}`;
}
export function rankList(st, data, all = false) {
  const cat = data.cats.find((c) => c.id === st.cat), rule = ruleOf(st.with, st.cut, st.age), rows = firstPass(cat, data.works, rule).rows; const show = all || st.more ? rows : rows.slice(0, 10);
  return `<h2>${catOf(st.cat).label} 순위대로 판정</h2><ol class="ranks">${show.map((r) => `<li class="${r.j.code}"><span class="rk">${r.rank}위</span><div><a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a><small>${r.w.g == null ? '' : `${LV[r.w.g]} · `}${r.w.a ? levelText(r.w, true) : esc(reason(r.j))} · ${genLink(r.slug)}</small></div><span class="say">${icon(r.j.code)}${SAY[r.j.code]}</span></li>`).join('')}</ol>${show.length < rows.length ? `<button type="button" class="btn" data-act="more">${rows.length}편 모두 보기</button>` : ''}${weekLine(data, ext(catUrl(catOf(st.cat)), 'GenRank.com'))}`;
}
export function gradeGap(st, data) {
  const s = sameGrade(data.works); if (!s.n || (st.with === 'parents' && !st.cut)) return '';
  const pick = (hot) => Object.entries(data.works).filter(([, w]) => w.g === 15 && w.a && (w.a[1] > 12) === hot && w.c?.length).sort((a, b) => Math.min(...a[1].c.map((x) => x[1])) - Math.min(...b[1].c.map((x) => x[1])) || (hot ? 0 : a[1].a[1] - b[1].a[1])).slice(0, 4);
  const li = (l) => l.map(([slug, w]) => `<li><a href="${workUrl(st, slug)}">${esc(w.n)}</a> <small>선정성 ${LV[w.a[1]]}급</small></li>`).join('');
  return `<h2>같은 15세인데 ${s.hot}편은 민망하고 ${s.calm}편은 괜찮아요</h2><p>15세 관람가 ${s.n}편의 선정성만 따로 봤어요. 등급 숫자만 보면 이 차이를 알 수 없어요.</p><div class="two"><div><h3 class="no">부모님 옆이라면 피할 15세</h3><ul>${li(pick(true))}</ul></div><div><h3 class="ok">부모님과 봐도 되는 15세</h3><ul>${li(pick(false))}</ul></div></div><p class="src">영상물등급위원회 내용정보 ${data.checkedAt} 확인 · 작품은 GenRank ${data.week} 주차 순위에서 골랐어요</p>`;
}
// GenRank 질문에 AI가 실제로 답한 작품을 같은 기준으로 판정 (AI 서비스를 나누지 않고 합쳐서 센다)
const ask = (q) => ext(qUrl(q.slug), 'GenRank 질문 보기');
const judged = (q, data, rule) => { const s = summarize(q.works.map((slug) => ({ slug })), data, rule); return { ...s, known: s.n - s.ask, left: s.ask + (q.unknown || 0) + (q.hidden || 0) }; };
export const leadQuestion = (st, data) => data.questions.find((q) => q.lead?.includes(st.with));
// 첫 화면의 사실: 그 상황을 실제로 물은 질문에서 AI가 꼽은 작품을 필름 컷으로 편다
export function leadView(st, data) {
  if (st.with === 'parents' && !st.cut) return gapLead(st, data);
  const q = leadQuestion(st, data); if (!q) return ''; const t = whoOf(st.with, st.age), s = judged(q, data, ruleOf(st.with, st.cut, st.age)); if (!s.known) return ''; const ord = { no: 0, ok: 1 };
  const rows = s.rows.filter((r) => r.j.code !== 'ask').sort((a, b) => ord[a.j.code] - ord[b.j.code]);
  const alt = (d) => { const x = judged(q, data, shiftRule(ruleOf(st.with, st.cut, st.age), d)); return `${x.known}편 중 ${x.danger}편`; };
  const sure = st.with === 'kid' || st.cut ? '' : `<p class="hint">선을 한 단계 풀면 ${alt(1)}, 조이면 ${alt(-1)}이 걸려요.</p>`;
  return `<p class="kick">AI에게 “${esc(q.text)}”라고 물었더니</p><h2>${s.danger ? `<b>${s.known}편 중 ${s.danger}편</b>은 ${esc(t.with)} 보기 어려워요` : `<b class="g">${s.known}편 모두</b> ${esc(t.with)} 봐도 돼요`}</h2>
<ul class="reel">${rows.map((r) => `<li class="${r.j.code}"><a href="${workUrl(st, r.slug)}"><b>${esc(short(r.w.n))}</b><span>${icon(r.j.code)}${r.j.over.length ? `${AXES[r.j.over[0].i]} ${LV[r.j.over[0].v]}` : LV[r.w.g]}</span></a></li>`).join('')}</ul>
<p class="hint">기준: ${st.cut ? '직접 바꾼 기준' : t.rule}.${s.left ? ` 등급이나 수위를 찾지 못한 ${s.left}편은 뺐어요.` : ''}</p>${sure}<p class="src">측정 주: ${data.week} 주차 · ${ask(q)} · 등급 ${ext('https://www.kmrb.or.kr/main/gd/grade/selectGradeList.do?category=MV&mi=1090', '영상물등급위원회')} ${data.checkedAt} 확인</p>`;
}
// 부모님과 볼 때의 맹점은 등급 숫자가 아니라 같은 15세 안의 선정성 차이다
function gapLead(st, data) {
  const s = sameGrade(data.works); if (!s.n) return ''; const best = (w) => Math.min(...w.c.map((x) => x[1]));
  const pick = (hot) => Object.entries(data.works).filter(([, w]) => w.g === 15 && w.a && w.c.length && (w.a[1] > 12) === hot).sort((a, b) => best(a[1]) - best(b[1])).slice(0, 8);
  const li = ([slug, w]) => { const no = w.a[1] > 12; return `<li class="${no ? 'no' : 'ok'}"><a href="${workUrl(st, slug)}"><b>${esc(short(w.n))}</b><span>${icon(no ? 'no' : 'ok')}선정성 ${LV[w.a[1]]}</span></a></li>`; };
  return `<p class="kick">“15세니까 부모님이랑 봐도 되겠지?”</p><h2>15세 ${s.n}편 중 <b>${s.hot}편</b>은 선정성도 15세급이에요</h2><ul class="reel">${[...pick(true), ...pick(false)].map(li).join('')}</ul><p class="hint">AI 추천 순위가 높은 작품부터 8편씩이에요. 등급 숫자는 똑같은 15세인데 민망한 정도가 달라요. 이 구분은 우리가 정한 게 아니라 영상물등급위원회가 항목별로 매긴 값이에요.</p><p class="src">측정 주: ${data.week} 주차 · 순위 ${ext('https://www.genrank.com/ko-kr/c/content-film', 'GenRank.com')} · 내용정보 ${ext('https://www.kmrb.or.kr/main/gd/grade/selectGradeList.do?category=MV&mi=1090', '영상물등급위원회')} ${data.checkedAt} 확인</p>`;
}
const short = (n) => n.replace(/\s*\([^)]*\)\s*$/, '').replace(/^극장판 /, '');
export function questionView(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), t = whoOf(st.with, st.age), list = data.questions.filter((q) => q.with.includes(st.with)); if (!list.length) return '';
  return `<h2>${esc(t.with)} 볼 때 물어볼 만한 질문</h2><p>GenRank가 AI에게 실제로 한 질문이에요. 답에 나온 작품을 같은 기준으로 판정했어요.</p><ul class="qs">${list.map((q) => { const s = judged(q, data, rule); const bad = s.rows.filter((r) => r.j.code === 'no'); return `<li><h3>${esc(q.text)}</h3><p>${!s.known ? '아직 판정할 수 있는 작품이 없어요.' : s.danger ? `<b class="n">${s.known}편 중 ${s.danger}편</b>이 걸려요.` : `<b class="g">${s.known}편 모두</b> 통과했어요.`}</p>${bad.length ? `<p class="hint">${bad.slice(0, 5).map((r) => `${esc(short(r.w.n))}(${LV[r.w.g]})`).join(', ')}${bad.length > 5 ? ` 외 ${bad.length - 5}편` : ''}</p>` : ''}${weekLine(data, ask(q))}</li>`; }).join('')}</ul>${data.answers ? `<p>AI 답변 ${data.answers.answers}개 중 <b>${data.answers.quiet}개</b>는 처음부터 끝까지 등급이나 수위를 한 번도 말하지 않았어요.</p>` : ''}`;
}
// ---- 거실 스크린: 첫 화면의 사실과 판정 결과가 같은 스크린에 뜬다. 소파에는 고른 사람이 앉는다.
const SEATS = { parents: [[62, 1], [120, .92], [178, 1]], crush: [[92, 1], [148, .94]], kid: [[92, 1], [146, .68]], alone: [[120, 1]] };
export const sofaSvg = (w) => `<svg class="sofa" viewBox="0 0 240 62" aria-hidden="true" focusable="false">${SEATS[w].map(([x, k]) => `<g transform="translate(${x} 62) scale(${k})"><circle cx="0" cy="-43" r="12"/><path d="M-23 0v-13c0-11 9-17 23-17s23 6 23 17V0z"/></g>`).join('')}<path class="back" d="M14 62V38c0-7 5-12 12-12s12 5 12 12h164c0-7 5-12 12-12s12 5 12 12v24z"/></svg>`;
export function screenView(st, data) {
  const a = data.answers, q = leadQuestion({ with: 'kid' }, data), s = q && judged(q, data, TARGETS.kid); let big, say, src;
  if (a?.works) { big = `${Math.floor((a.silent / a.works) * 100)}%`; say = `AI가 영화·애니를 ${a.works}번 추천하면서 <b>${a.silent}번</b>은 등급도 수위도 말하지 않았어요`; src = ext('https://www.genrank.com/ko-kr', `GenRank 질문 ${data.questions.length}개의 AI 답변 ${a.answers}개`); }
  else if (s?.known) { big = `${s.known}편 중 ${s.danger}편`; say = '“가족이랑 같이 보기 좋은” 한국 영화를 물었는데 <b>전체관람가가 아니었어요</b>'; src = ext(qUrl(q.slug), 'GenRank 질문'); } else return '';
  return `<div class="scr"><strong${big.length > 5 ? ' class="long"' : ''}>${big}</strong><p>${say}</p><small>${src} · 측정 주: ${data.week} 주차</small></div>${sofaSvg(st.with)}`;
}
// 이번 주에 순위가 많이 오른 작품: 다시 와 볼 이유
export function moversView(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), seen = new Set(); const up = data.cats.filter((c) => c.id !== 'film').flatMap((c) => c.items.filter((x) => x.prev - x.rank >= 5 && data.works[x.slug]).map((x) => ({ ...x, cat: c.id, up: x.prev - x.rank }))).sort((a, b) => b.up - a.up).filter((x) => !seen.has(x.slug) && seen.add(x.slug)).slice(0, 6);
  if (!up.length) return '';
  return `<h2>이번 주 많이 오른 작품, 틀어도 될까?</h2><ol class="ranks">${up.map((x) => { const j = judge(data.works[x.slug], rule); return `<li class="${j.code}"><span class="rk">+${x.up}</span><div><a href="${workUrl(st, x.slug)}">${esc(data.works[x.slug].n)}</a><small>${catOf(x.cat).label} ${x.prev}위에서 ${x.rank}위로 · ${genLink(x.slug)}</small></div><span class="say">${icon(j.code)}${SAY[j.code]}</span></li>`; }).join('')}</ol>${weekLine(data)}`;
}
export const genLink = (slug) => ext(entUrl(slug), 'GenRank');
// 작품마다 GenRank 원본으로 가는 길: 작품, 순위, 이 작품이 나온 질문
export function genrankView(st, slug, data) {
  const w = data.works[slug], qs = data.questions.filter((q) => q.works.includes(slug)); const row = (l, a) => `<li><span>${l}</span>${a}</li>`;
  const list = [...(w.c.length ? [row('작품', ext(entUrl(slug), `${esc(short(w.n))} 원본 보기`))] : []), ...w.c.map(([id, n]) => row('순위', ext(catUrl(catOf(id)), `${catOf(id).label} ${n}위`))), ...qs.map((q) => row('질문', ext(qUrl(q.slug), esc(q.text))))];
  if (!list.length) list.push(row('분야', ext(catUrl(CATS[0]), 'GenRank 영화 순위 보기')));
  return `<h2>GenRank.com 원본</h2>${w.c.length || qs.length ? '' : '<p>이번 주 순위와 질문 답변에는 없는 작품이에요.</p>'}<ul class="orig">${list.join('')}</ul><p class="src">측정 주: ${data.week} 주차</p>`;
}
// 판정 한 줄 이름표. 결과 스크린과 티켓이 같은 말을 쓴다: 하나라도 걸리면 불가, 걸린 건 없어도 모르는 게 있으면 확인 필요, 모두 통과해야 허가
export const verdictOf = (s) => (s.danger ? { code: 'no', stamp: '상영 불가', save: '경보 티켓 저장', head: '거실 민망 경보', big: `${s.n}편 중 ${s.danger}편`, count: `${s.danger}편`, what: '걸리는 작품', title: '틀지 마세요' } : s.ask ? { code: 'ask', stamp: '확인 필요', save: '확인 필요 티켓 저장', head: '틀기 전 확인', big: `${s.n}편 중 ${s.ask}편`, count: `${s.ask}편`, what: '확인할 작품', title: '확인하고 트세요' } : { code: 'ok', stamp: '상영 허가', save: '상영 허가 티켓 저장', head: '거실 상영 허가', big: `${s.ok}편 통과`, count: `${s.ok}편`, what: '통과한 작품', title: '틀어도 돼요' });
const aiSaid = (r) => (!r.said ? '' : r.said.level ? 'AI가 수위를 적음' : r.said.unsure ? 'AI는 수위를 모른다고 함' : r.said.grade ? 'AI는 등급만 적음' : 'AI는 등급도 수위도 안 적음');
export function resultView(st, data) {
  const t = whoOf(st.with, st.age), rule = ruleOf(st.with, st.cut, st.age), s = summarize(st.found, data, rule);
  if (!s.n) return `<div class="empty">${icon('ask')}<p><b>이 글에서 작품 제목을 찾지 못했어요.</b> 제목이 들어 있는 부분을 붙여 넣거나, 제목을 한 줄에 하나씩 적어 주세요.</p></div>`;
  const skip = new Set(st.found.map((f) => f.slug).filter(Boolean)); const order = { no: 0, ask: 1, ok: 2 };
  const rows = [...s.rows].sort((a, b) => order[a.j.code] - order[b.j.code]).map((r) => { let alt = null; if (r.j.code === 'no') { [alt] = alternatives(r.slug, data, rule, skip); if (alt) skip.add(alt.slug); } return { ...r, alt }; });
  const item = (r) => `<li class="${r.j.code}"><div class="ft">${icon(r.j.code)}<div><b>${r.w ? `<a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a>` : esc(r.name)}</b>${r.j.over.length ? `<p class="why">${r.j.over.slice(0, 2).map((x) => `${WHY[x.i]} <b>${LV[x.v]}급</b>`).join('<br>')}</p>` : `<p class="why">${r.w ? (r.w.g == null ? '등급 모름' : GRADE[r.w.g]) : '자료에 없는 작품'}</p>`}<small>${r.w ? (r.j.over.length ? GRADE[r.w.g] : esc(reason(r.j))) : '틀기 전에 등급을 확인하세요'}${aiSaid(r) ? ` · ${aiSaid(r)}` : ''}</small>${r.w?.a ? `<small class="lv">영등위: ${levelText(r.w, true)}</small>` : ''}</div><span class="say">${SAY[r.j.code]}</span></div>${r.alt ? `<p class="alt">대신 <a href="${workUrl(st, r.alt.slug)}">${esc(r.alt.w.n)}</a> <small>${LV[r.alt.w.g]} · AI 추천 ${catOf(r.alt.cat).label} ${r.alt.rank}위</small></p>` : ''}</li>`;
  const v = verdictOf(s), near = { no: `${esc(t.near)} 틀었다가 ${t.mood} 작품`, ask: '걸린 작품은 없지만 확인할 작품', ok: `${esc(t.near)} 걸리는 작품이 없어요` }[v.code];
  const head = `<div class="hall${st.play ? ' go' : ''}"><div class="scr"><p class="alarm${{ no: '', ok: ' calm', ask: ' wait' }[v.code]}"><span>${near}</span><strong>${v.big}</strong></p><i class="stamp ${v.code}">${v.stamp}</i>${st.play ? `<div class="run" aria-hidden="true"><div>${rows.slice(0, 8).map((r) => `<span class="${r.j.code}">${esc(r.w ? short(r.w.n) : r.name)}</span>`).join('')}</div></div>` : ''}</div>${sofaSvg(st.with)}</div>`;
  return `<div class="verdict">${head}<dl class="rates">${st.shared ? '' : `<div><dt>AI가 수위를 알려 주지 않은 비율</dt><dd><b>${s.noLevelPct}%</b><small>${s.n}편 중 ${s.noLevel}편${s.unsure ? `, ‘모름’ ${s.unsure}편` : ''}</small></dd></div>`}<div><dt>영등위 자료로 판정</dt><dd><b>${s.n - s.ask}편</b><small>걸림 ${s.danger} · 통과 ${s.ok} · 확인 필요 ${s.ask}</small></dd></div></dl>
${rows.some((r) => r.j.code !== 'ok') ? `<ul class="found">${rows.filter((r) => r.j.code !== 'ok').map(item).join('')}</ul>` : ''}${s.ok ? `<details class="passed"${s.danger + s.ask ? '' : ' open'}><summary>${icon('ok')}<span>통과 ${s.ok}편 <small>${rows.filter((r) => r.j.code === 'ok').slice(0, 3).map((r) => esc(short(r.w.n))).join(', ')}${s.ok > 3 ? ` 외 ${s.ok - 3}편` : ''}</small></span></summary><ul>${rows.filter((r) => r.j.code === 'ok').map((r) => `<li><a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a> <small>${GRADE[r.w.g]} · ${levelText(r.w, true)}</small></li>`).join('')}</ul></details>` : ''}
<div class="act"><button type="button" class="btn main" data-act="ticket">${icon('save')}${v.save}</button><button type="button" class="btn" data-act="share">${icon('link')}결과 링크 복사</button></div><div class="again"><h3>AI에게 이렇게 다시 물어보세요</h3><pre id="asktext">${esc(askText(st.with, rule, st.age, rows.filter((r) => r.j.code === 'no').map((r) => short(r.w.n)).slice(0, 8)))}</pre><button type="button" class="btn" data-act="reask">${icon('link')}이 문장 복사</button><p class="hint">새 답을 받으면 위에 다시 붙여 넣어 확인하세요.</p></div>${weekLine(data)}</div>`;
}
export function rulesView(st) {
  const r = ruleOf(st.with, st.cut, st.age); const sel = (v, i, l) => `<label><span>${l}</span><select data-cut="${i}">${LEVELS.map((x) => `<option value="${x}"${x === v ? ' selected' : ''}>${LV[x]}${x === 19 ? '도 괜찮음' : '까지'}</option>`).join('')}</select></label>`;
  return `<p>${whoOf(st.with, st.age).label} 기준: ${st.cut ? '직접 바꾼 기준이에요.' : `${whoOf(st.with, st.age).rule}.`}</p><div class="cuts">${sel(r.top, 0, '관람등급')}${AXES.map((a, i) => sel(r.cut[i], i + 1, a)).join('')}</div>${st.cut ? '<button type="button" class="btn" data-act="uncut">원래 기준으로</button>' : ''}<p class="hint">통과 기준은 영등위 기준이 아니라 우리가 정한 값이에요. 사람마다 다르니 바꿔 쓰세요.</p>`;
}
export const errorView = (msg) => `<div class="empty" role="alert">${icon('ask')}<p><b>작품 자료를 불러오지 못했어요.</b> ${esc(msg)}</p><button type="button" class="btn" data-act="retry">다시 불러오기</button></div>`;

// ---- 공유 이미지: 판정 티켓 1080x1350 ----
const cutText = (t, k) => { let w = 0, o = ''; for (const ch of t) { w += ch.charCodeAt(0) > 255 ? 1 : 0.58; if (w > k) return `${o.trim()}…`; o += ch; } return t; };
export function ticketSvg(st, data) {
  const t = whoOf(st.with, st.age), s = summarize(st.found, data, ruleOf(st.with, st.cut, st.age)); const ord = { no: 0, ask: 1, ok: 2 }; const rows = [...s.rows].sort((a, b) => ord[a.j.code] - ord[b.j.code]).slice(0, 7); const red = '#c3221a', green = '#12664a', ink = '#17191c', mute = '#565b60', amb = '#7a5000'; const v = verdictOf(s), tone = { no: red, ok: green, ask: amb }[v.code];
  const line = (r, i) => { const y = 640 + i * 66, c = { no: red, ok: green, ask: amb }[r.j.code]; return `<text x="120" y="${y}" font-size="34" font-weight="700" fill="${ink}">${esc(cutText(r.w ? r.w.n : r.name, 15))}</text><text x="960" y="${y}" text-anchor="end" font-size="30" font-weight="700" fill="${c}">${esc(r.j.over.length ? `${AXES[r.j.over[0].i]} ${LV[r.j.over[0].v]}급` : r.j.code === 'no' ? LV[r.w.g] : SAY[r.j.code])}</text>`; };
  const dots = Array.from({ length: 27 }, (_, i) => `<circle cx="${60 + i * 37}" cy="1130" r="7" fill="${tone}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><style>text{font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif}</style><rect width="1080" height="1350" fill="${tone}"/><path d="M50 50H1030V1090A40 40 0 001030 1170V1300H50V1170A40 40 0 0050 1090Z" fill="#fbfbf9"/>${dots}
<text x="120" y="150" font-size="34" font-weight="700" fill="${mute}">${v.head}</text><text x="960" y="150" text-anchor="end" font-size="34" fill="${mute}">${esc(t.label)} 기준${st.cut ? '(직접 조정)' : ''}</text><text x="116" y="262" font-size="${v.title.length > 7 ? 64 : 78}" font-weight="800" letter-spacing="-3" fill="${ink}">${v.title}</text><text x="116" y="440" font-size="150" font-weight="800" letter-spacing="-6" fill="${tone}">${v.count}</text><text x="960" y="400" text-anchor="end" font-size="34" fill="${mute}">AI가 추천한 ${s.n}편 중</text><text x="960" y="442" text-anchor="end" font-size="34" fill="${mute}">${v.what}</text><path d="M120 500H960" stroke="${ink}" stroke-width="4"/><text x="120" y="565" font-size="28" fill="${mute}">작품</text><g transform="rotate(-8 800 235)" fill="none" stroke="${tone}"><rect x="640" y="180" width="320" height="112" rx="10" stroke-width="8"/><rect x="652" y="192" width="296" height="88" rx="5" stroke-width="3"/><text x="800" y="256" text-anchor="middle" font-size="60" font-weight="800" letter-spacing="-1" fill="${tone}" stroke="none">${v.stamp}</text></g><text x="960" y="565" text-anchor="end" font-size="28" fill="${mute}">이유</text>${rows.map(line).join('')}
${st.shared ? `<text x="120" y="1232" font-size="34" fill="${ink}">틀기 전에 확인하세요</text>` : `<text x="120" y="1232" font-size="34" fill="${ink}">AI가 수위를 알려 주지 않은 비율</text><text x="960" y="1236" text-anchor="end" font-size="52" font-weight="800" fill="${ink}">${s.noLevelPct}%</text>`}<text x="120" y="1280" font-size="24" fill="${mute}">틀어도 돼요? · 순위 GenRank.com ${data.week} 주차 · 등급 영상물등급위원회</text></svg>`;
}
export { WHY, sourceName, judge, reason, entUrl, qUrl };
