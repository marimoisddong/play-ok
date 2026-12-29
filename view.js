// 상태를 HTML 문자열로 바꾼다. 빌드(미리 그리기)와 브라우저가 같은 함수를 쓴다.
import { AXES, WHY, LEVELS, LV, GRADE, CATS, TARGETS, AGES, whoOf, shiftRule, askText, levelText, ruleOf, judge, reason, firstPass, dropRate, alternatives, summarize, sameGrade, awkward, awkwardTop, quip, nextTuesday, catUrl, entUrl, qUrl } from './core.js';
import { emptyView } from './status.js';
import { SOUNDS, COVERS, firstSound, safePicks, flipSvg } from './escape.js';
import { PHASES, ROOM, simulate, roomSvg } from './sim.js';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PATHS = { ok: '<circle cx="12" cy="12" r="9"/><path d="M7.500 12.500l3 3 6-6.500"/>', no: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M8.500 8.500l7 7M15.500 8.500l-7 7"/>', ask: '<path d="M12 3.500L22 20.500H2z"/><path d="M12 10v5M12 17.500v.5"/>', out: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', save: '<path d="M12 4v11M7 10.500l5 5 5-5M4 20h16"/>', box: '<path d="M4 8h16v11H4zM4 8l2.500-4h11L20 8M9.500 12h5"/>', bell: '<path d="M6 17V11a6 6 0 0112 0v6l1.500 1.500h-15zM10 21h4"/>', send: '<path d="M4 12l16-8-6 16-3-6.500z"/>', pot: '<path d="M4 10h16v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM2 10h20M9 3v3M14 3v3"/>', power: '<path d="M12 3v9M6.500 7a8 8 0 1011 0"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6"/>', play: '<path d="M7 4l13 8-13 8z"/>', link: '<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>' };
export const icon = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PATHS[k]}</svg>`;
export const ext = (u, t, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(u)}" target="_blank" rel="noopener">${t}${icon('out')}</a>`;
export const SAY = { ok: '틀어도 돼요', no: '틀지 마세요', ask: '확인 필요' };
export const catOf = (id) => CATS.find((c) => c.id === id);
export const weekLine = (data, link) => `<p class="src">측정 주: ${data.week} 주차 · 출처 ${link || ext('https://www.genrank.com/ko-kr', 'GenRank.com')}</p>`;
const page = (st, path) => `${st.root || './'}${path}`;
export const workUrl = (st, slug) => page(st, `m/${encodeURIComponent(slug)}/`);
const sourceName = (w) => (w.s === 'kobis' ? 'KOBIS' : '영상물등급위원회');

export const targetPicker = (st) => `<fieldset id="who"><legend class="sr">누구랑 보나요?</legend><div class="who">${Object.entries(TARGETS).map(([k, t]) => `<label><input type="radio" name="with" value="${k}"${st.with === k ? ' checked' : ''}><span>${t.label.replace('·어린이', '')}</span></label>`).join('')}</div></fieldset><fieldset id="ages"${st.with === 'kid' ? '' : ' hidden'}><legend>조카는 몇 살쯤이에요?</legend><div class="who three">${Object.entries(AGES).map(([k, a]) => `<label><input type="radio" name="age" value="${k}"${(st.age || 'little') === k ? ' checked' : ''}><span>${a.label}</span></label>`).join('')}</div></fieldset>`;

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
  return `<h2>${catOf(st.cat).label} 순위대로 판정</h2><ol class="ranks">${show.map((r) => `<li class="${r.j.code}"><span class="rk">${r.rank}위</span><div><a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a><small>${r.w.g == null ? '' : `${LV[r.w.g]} · `}${r.w.a ? levelText(r.w, true) : esc(reason(r.j))} · ${srcLink(data, r.slug)}</small></div><span class="say">${icon(r.j.code)}${SAY[r.j.code]}</span></li>`).join('')}</ol>${show.length < rows.length ? `<button type="button" class="btn" data-act="more">${rows.length}편 모두 보기</button>` : ''}${weekLine(data, ext(catUrl(catOf(st.cat)), 'GenRank.com'))}`;
}
export function gradeGap(st, data) {
  const s = sameGrade(data.works); if (!s.n || (st.with === 'parents' && !st.cut)) return '';
  const pick = (hot) => Object.entries(data.works).filter(([, w]) => w.g === 15 && w.a && (w.a[1] > 12) === hot && w.c?.length).sort((a, b) => Math.min(...a[1].c.map((x) => x[1])) - Math.min(...b[1].c.map((x) => x[1])) || (hot ? 0 : a[1].a[1] - b[1].a[1])).slice(0, 4);
  const li = (l) => l.map(([slug, w]) => `<li><a href="${workUrl(st, slug)}">${esc(w.n)}</a> <small>선정성 ${LV[w.a[1]]}급 · ${srcLink(data, slug)}</small></li>`).join('');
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
<ul class="reel">${rows.map((r) => `<li class="${r.j.code}"><a href="${workUrl(st, r.slug)}"><b>${esc(short(r.w.n))}</b><span>${icon(r.j.code)}${r.j.over.length ? `${AXES[r.j.over[0].i]} ${LV[r.j.over[0].v]}` : LV[r.w.g]}</span></a>${srcLink(data, r.slug)}</li>`).join('')}</ul>
<p class="hint">기준: ${st.cut ? '직접 바꾼 기준' : t.rule}.${s.left ? ` 등급이나 수위를 찾지 못한 ${s.left}편은 뺐어요.` : ''}</p>${sure}<p class="src">측정 주: ${data.week} 주차 · ${ask(q)} · 등급 ${ext('https://www.kmrb.or.kr/main/gd/grade/selectGradeList.do?category=MV&mi=1090', '영상물등급위원회')} ${data.checkedAt} 확인</p>`;
}
// 부모님과 볼 때의 맹점은 등급 숫자가 아니라 같은 15세 안의 선정성 차이다
function gapLead(st, data) {
  const s = sameGrade(data.works); if (!s.n) return ''; const best = (w) => Math.min(...w.c.map((x) => x[1]));
  const pick = (hot) => Object.entries(data.works).filter(([, w]) => w.g === 15 && w.a && w.c.length && (w.a[1] > 12) === hot).sort((a, b) => best(a[1]) - best(b[1])).slice(0, 8);
  const li = ([slug, w]) => { const no = w.a[1] > 12; return `<li class="${no ? 'no' : 'ok'}"><a href="${workUrl(st, slug)}"><b>${esc(short(w.n))}</b><span>${icon(no ? 'no' : 'ok')}선정성 ${LV[w.a[1]]}</span></a>${srcLink(data, slug)}</li>`; };
  return `<p class="kick">“15세니까 부모님이랑 봐도 되겠지?”</p><h2>15세 ${s.n}편 중 <b>${s.hot}편</b>은 선정성도 15세급이에요</h2><ul class="reel">${[...pick(true), ...pick(false)].map(li).join('')}</ul><p class="hint">AI 추천 순위가 높은 작품부터 8편씩이에요. 등급 숫자는 똑같은 15세인데 민망한 정도가 달라요. 이 구분은 우리가 정한 게 아니라 영상물등급위원회가 항목별로 매긴 값이에요.</p><p class="src">측정 주: ${data.week} 주차 · 순위 ${ext('https://www.genrank.com/ko-kr/c/content-film', 'GenRank.com')} · 내용정보 ${ext('https://www.kmrb.or.kr/main/gd/grade/selectGradeList.do?category=MV&mi=1090', '영상물등급위원회')} ${data.checkedAt} 확인</p>`;
}
const short = (n) => n.replace(/\s*\([^)]*\)\s*$/, '').replace(/^극장판 /, '');
export function questionView(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), t = whoOf(st.with, st.age), list = data.questions.filter((q) => q.with.includes(st.with)); if (!list.length) return '';
  return `<h2>${esc(t.with)} 볼 때 물어볼 만한 질문</h2><p>GenRank가 AI에게 실제로 한 질문이에요. 답에 나온 작품을 같은 기준으로 판정했어요.</p><ul class="qs">${list.map((q) => { const s = judged(q, data, rule); const bad = s.rows.filter((r) => r.j.code === 'no'); return `<li><h3>${esc(q.text)}</h3><p>${!s.known ? '아직 판정할 수 있는 작품이 없어요.' : s.danger ? `<b class="n">${s.known}편 중 ${s.danger}편</b>이 걸려요.` : `<b class="g">${s.known}편 모두</b> 통과했어요.`}</p>${bad.length ? `<p class="hint">${bad.slice(0, 5).map((r) => `${esc(short(r.w.n))}(${LV[r.w.g]})`).join(', ')}${bad.length > 5 ? ` 외 ${bad.length - 5}편` : ''}</p>` : ''}${weekLine(data, ask(q))}</li>`; }).join('')}</ul>${data.answers ? `<p>AI 답변 ${data.answers.answers}개 중 <b>${data.answers.quiet}개</b>는 처음부터 끝까지 등급이나 수위를 한 번도 말하지 않았어요.</p>` : ''}`;
}
// ---- 민망 지수는 TV 음량 막대로 그린다. 숫자와 이름을 글자로도 적는다.
export const volBar = (n, code, name, unit = '') => `<div class="vol ${code}"><span>${name}</span><svg viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">${Array.from({ length: 20 }, (_, i) => `<rect${n > i * 5 ? ' class="on"' : ''} x="${i * 10 + 1}" y="0" width="7" height="18"/>`).join('')}</svg><b>${n}${unit && `<i>${unit}</i>`}</b></div>`;
export function topView(st, data, n = 5, h = 'h2') {
  const t = TARGETS[st.with], rule = ruleOf(st.with, st.cut, st.age), rows = awkwardTop(data, st.with, rule, n); if (!rows.length) return '';
  return `<${h}>이번 주 AI 추천 순위에서 ${t.idx}가 높은 ${rows.length}편</${h}><ol class="tops">${rows.map((x) => { const j = judge(x.w, rule); return `<li><a href="${workUrl(st, x.slug)}">${esc(short(x.w.n))}</a><small>AI 추천 ${catOf(x.cat).label} ${x.rank}위 · ${LV[x.w.g]} · ${levelText(x.w, true)} · ${srcLink(data, x.slug)}</small>${volBar(x.at, j.code, t.idx)}</li>`; }).join('')}</ol>${n < 10 ? `<p><a class="more" href="${page(st, `awkward/#${st.with}`)}">상황별 10편씩 보기</a></p>` : ''}<p class="hint">영등위 일곱 항목을 상황에 맞는 무게로 더한 0~100점이에요. 60점부터 틀지 마세요.</p>${weekLine(data)}`;
}
// 겉보기와 반대인 두 작품: 험해 보여도 통과하는 쪽과, 순해 보여도 걸리는 쪽 (부모님 기준)
export function twist(data) {
  const at = (w) => awkward(w, 'parents'), best = (w) => Math.min(...w.c.map((x) => x[1])); const all = Object.entries(data.works).filter(([, w]) => w.a && w.g === 15 && w.c.length).map(([slug, w]) => ({ slug, w, at: at(w), rank: best(w) })).sort((a, b) => a.rank - b.rank);
  const rough = all.filter((x) => x.w.a[2] === 15 && x.w.a[4] >= 12 && x.at < 60), sweet = all.filter((x) => x.w.a[1] === 15 && x.w.a[2] <= 12 && x.at >= 60); return rough.length && sweet.length ? { rough: rough.slice(0, 4), sweet: sweet.slice(0, 4) } : null;
}
export function twistView(st, data) {
  const x = twist(data); if (!x) return ''; const q = (w) => `〈${esc(short(w.n))}〉`; const li = (l, c) => `<ul class="tops">${l.map((y) => `<li><a href="${workUrl(st, y.slug)}">${esc(short(y.w.n))}</a><small>${levelText(y.w, true)} · ${srcLink(data, y.slug)}</small>${volBar(y.at, c, '거실 민망 지수')}</li>`).join('')}</ul>`;
  return `<h2>부모님 앞에서는 ${q(x.rough[0].w)}보다 <b class="n">${q(x.sweet[0].w)}</b> 쪽이 더 민망해요</h2><p>네 편은 폭력성이 15세급인데 통과하고, 네 편은 폭력성이 낮은데 선정성에서 걸려요. 관람등급은 모두 똑같은 15세예요.</p><div class="two"><div><h3 class="ok">험해 보여도 틀어도 돼요</h3>${li(x.rough, 'ok')}</div><div><h3 class="no">순해 보여도 틀지 마세요</h3>${li(x.sweet, 'no')}</div></div>${weekLine(data)}`;
}
// ---- 거실 시뮬레이터: 장면 단추를 누르면 소파, 게이지, 반응 기록이 함께 바뀐다. 작품 페이지에는 끝 장면과 기록 전부를 글로 깔아 둔다.
const SIMNOTE = '확률은 실제 통계가 아니라 영등위 일곱 항목의 수위로 계산한 상상이에요. 몇 분에 나오는지는 공개 자료에 없어서, 약한 항목부터 센 항목 차례로 틀어요.';
export function simView(st, data, { slug, phase = 2, films = [], still = false, h = 'h2' }) {
  const w = data.works[slug], t = whoOf(st.with, st.age), x = simulate(w, st.with, ruleOf(st.with, st.cut, st.age)); if (!x) return ''; const now = x.steps[phase], name = esc(short(w.n));
  const lines = (s) => (s.log.length ? s.log.map((l) => `<p${l.over ? ' class="no"' : ''}><b>${AXES[l.i]} ${LV[l.v]}${l.v === 19 ? '' : '급'}</b> ${l.text}</p>`).join('') : `<p>${s.calm}</p>`);
  return `<div class="sim" data-slug="${esc(slug)}" data-phase="${phase}"><${h}>${esc(t.spot)} 〈${name}〉 틀면</${h}><p class="report ${x.no ? 'no' : 'ok'}">${esc(x.line)}</p><p class="src">〈${name}〉 ${srcLink(data, slug)} · 측정 주: ${data.week} 주차</p>${films.length > 1 ? `<label class="pickfilm"><span>틀어 볼 작품</span><select data-film>${films.map((f) => `<option value="${esc(f)}"${f === slug ? ' selected' : ''}>${esc(short(data.works[f].n))}</option>`).join('')}</select></label>` : ''}
<div class="tv"><div class="stage">${roomSvg(st.with, now.tier)}</div>${still ? '' : `<div class="phases" role="group" aria-label="장면 고르기">${PHASES.map((p, i) => `<button type="button" data-act="phase" data-to="${i}" aria-pressed="${i === phase}">${p}</button>`).join('')}</div><button type="button" class="btn" data-act="replay">${icon('play')}처음부터 다시 틀기</button>`}</div>
<div class="said"><div class="gauges">${now.gauges.map(([g, n]) => volBar(n, n >= 60 ? 'no' : 'ok', g, '%')).join('')}</div><h3>${still ? '장면마다 이런 일이 생겨요' : '거실 반응 기록'}</h3><ol class="log"${still ? '' : ' aria-live="polite"'}>${x.steps.slice(0, phase + 1).map((s) => `<li><span>${s.name}</span><div>${lines(s)}</div></li>`).join('')}</ol></div><p class="hint">${SIMNOTE}</p></div>`;
}
// 붙여 넣기 전에 먼저 보여 줄 작품: 순위가 높으면서 이 상황에서 걸리는 것 (부모님은 겉보기에 순한 쪽)
export function demoSlug(st, data) { const t = st.with === 'parents' && !st.cut && twist(data); if (t) return t.sweet[0].slug; const l = awkwardTop(data, st.with, ruleOf(st.with, st.cut, st.age), 999), bad = l.filter((x) => x.at >= 60).sort((a, b) => a.rank - b.rank || b.at - a.at); return (bad[0] || l[0])?.slug; }
export function demoView(st, data, slug, phase) { const s = slug || demoSlug(st, data); return s ? `<p class="kick">거실 시뮬레이터 · 이번 주 AI 추천 순위에서</p>${simView(st, data, { slug: s, phase })}${weekLine(data)}` : ''; }
// ---- 폰 뒤집기 탈출: 보는 중에 쓰는 도구
const SOUND_ICON = { bell: 'bell', parcel: 'box', ramen: 'pot' };
export const escapeForm = (st) => `<div class="esc-set"><fieldset><legend>울릴 소리</legend><div class="opts">${Object.entries(SOUNDS).map(([k, x]) => `<label><input type="radio" name="sound" value="${k}"${(st.sound || firstSound(st.with)) === k ? ' checked' : ''}><span>${icon(SOUND_ICON[k])}<b>${x.label}</b><small>${x.word}, “${x.excuse}”</small></span></label>`).join('')}</div></fieldset><fieldset><legend>다시 들었을 때 보일 화면</legend><div class="opts">${Object.entries(COVERS).map(([k, x]) => `<label><input type="radio" name="cover" value="${k}"${(st.cover || 'picks') === k ? ' checked' : ''}><span>${icon(k === 'picks' ? 'ok' : 'power')}<b>${x.label}</b><small>${x.hint}</small></span></label>`).join('')}</div></fieldset></div>`;
export function escapeView(st, data, times = 0) {
  return `<h2>민망한 장면이 오면 <b class="y">폰을 뒤집으세요</b></h2><p>초인종이 울리고, 다시 들면 화면이 위장돼 있어요.</p><div class="stage two-up"><div>${flipSvg()}</div><div>${roomSvg(st.with, 4)}</div></div><div class="act"><button type="button" class="btn main" data-act="arm">${icon('play')}영화 틀고 탈출 대기</button></div><details class="fold small"><summary>소리와 위장 화면 고르기</summary>${escapeForm(st)}<div class="act"><button type="button" class="btn" data-act="listen">${icon('sound')}소리 미리 듣기</button></div><p class="hint">폰 기울기만 읽고 저장하지 않아요. 무음을 풀고 음량을 올려 두세요. 기울기를 못 읽는 기기에서는 단추로 울려요.</p></details>${times ? `<p class="hint">이 기기에서 지금까지 <b>${times}번 탈출</b>했어요.</p>` : ''}`;
}
// 다시 들었을 때의 화면. 옆에서 봐도 평범해 보여야 해서 판정, 경고, 앱 이름을 쓰지 않는다
export function coverView(st, data, off = false) {
  if (st.cover === 'remote') return off ? '<div class="tvoff"><i></i><p>TV가 꺼졌습니다</p></div>' : `<div class="remote"><p>거실 TV</p><button type="button" data-act="poweroff" aria-label="전원 끄기">${icon('power')}</button><p>전원</p></div>`;
  const l = safePicks(data, st.with, ruleOf(st.with, st.cut, st.age));
  return `<div class="picks"><h2>오늘 같이 볼 작품</h2><ol>${l.map((x) => `<li><b>${esc(short(x.w.n))}</b><small>${GRADE[x.w.g]} · ${catOf(x.cat).label} ${x.rank}위</small></li>`).join('')}</ol><p class="src">측정 주: ${data.week} 주차 · 순위 GenRank.com</p></div>`;
}
// ---- 순위를 위에서부터 내려갈 때 전체관람가가 처음 나오는 자리. 우리 기준이 섞이지 않은 등급 그대로의 사실이다
export function allAges(data) {
  return data.cats.filter((c) => c.id !== 'film' && c.items.some((x) => data.works[x.slug])).map((c) => { const l = c.items.filter((x) => data.works[x.slug]), hit = l.find((x) => data.works[x.slug].g === 0), end = (hit ? hit.rank : l.at(-1).rank + 1) - 1, before = l.filter((x) => x.rank <= end); return { id: c.id, label: catOf(c.id).label, hit, end, known: before.filter((x) => data.works[x.slug].g != null).length, blank: before.filter((x) => data.works[x.slug].g == null).length }; }).sort((a, b) => b.end - a.end);
}
export const allAgesLead = (data) => { const l = allAges(data), k = l.find((x) => x.id === 'korean'); return k?.end >= 10 ? k : l[0]; };
export function allAgesView(st, data) {
  const l = allAges(data), k = allAgesLead(data); if (!k) return emptyView('분야별 순위'); const name = (x) => `〈${esc(short(data.works[x.slug].n))}〉`, top = data.cats.find((c) => c.id === k.id).items[0], q = leadQuestion({ with: 'kid' }, data), s = q && judged(q, data, TARGETS.kid), told = q && data.answers?.by?.[q.slug];
  return `<h2>AI 추천 ${k.label} ${k.end}위 안에 전체관람가는 <b class="n">0편</b>이에요</h2><p>1위 ${name(top)}부터 ${k.end}위까지 등급을 확인한 ${k.known}편이 모두 12세 이상이에요.${k.blank ? ` ${k.blank}편은 등급을 찾지 못했어요.` : ''}</p>${s?.danger ? `<p>“${esc(q.text)}”라고 콕 집어 물어도 ${s.known}편 중 <b>${s.danger}편</b>이 전체관람가가 아니었어요.${told ? ` 그 답 ${told.n}개 중 등급이나 수위를 한 번이라도 말한 답은 <b>${told.n - told.quiet}개</b>예요.` : ''} ${ask(q)}</p>` : ''}<table class="v4 exits"><thead><tr><th>AI 추천 순위</th><th>첫 전체관람가</th></tr></thead><tbody>${l.map((x) => `<tr><th><a href="${page(st, `c/${catOf(x.id).key}/`)}">${x.label}</a><small>${ext(catUrl(catOf(x.id)), 'GenRank 순위')}</small></th><td><b>${x.hit ? `${x.hit.rank}위` : `${x.end}위까지 없음`}</b>${x.hit ? `<small>${name(x.hit)} · ${srcLink(data, x.hit.slug)}</small>` : ''}${x.blank ? `<small>그 위 ${x.blank}편은 등급 모름</small>` : ''}</td></tr>`).join('')}</tbody></table>${weekLine(data)}`;
}
// ---- 분야마다 소파가 얼마나 빨리 비는지: 순위 10위 안에서 걸리는 편수와 첫 자리
export function exits(data, n = 10) {
  return data.cats.filter((c) => c.id !== 'film').map((c) => ({ id: c.id, label: catOf(c.id).label, by: Object.fromEntries(['parents', 'kid'].map((k) => { const l = c.items.filter((x) => data.works[x.slug]).map((x) => ({ ...x, code: judge(data.works[x.slug], TARGETS[k]).code })).filter((x) => x.code !== 'ask'), top = l.filter((x) => x.rank <= n); return [k, { known: top.length, no: top.filter((x) => x.code === 'no').length, first: l.find((x) => x.code === 'no') }]; })) }));
}
export function exitView(st, data) {
  const l = exits(data), a = l.find((x) => x.id === 'anime').by.kid, m = l.find((x) => x.id === 'animated').by.kid, say = (x) => (x.known ? `${x.known}편 중 ${x.no}편` : '자료 없음'), first = (x) => (x.first ? `${x.first.rank}위 〈${esc(short(data.works[x.first.slug].n))}〉 ${srcLink(data, x.first.slug)}` : '50위까지 없음'); if (!a.known || !m.known) return '';
  const big = a.no / a.known > m.no / m.known + 0.3;
  return `<h2>${big ? `만화니까 괜찮겠지? AI 추천 TV 애니 10위 안 ${a.known}편 중 조카와 볼 수 있는 건 <b class="n">${a.known - a.no}편</b>이에요` : '순위대로 틀면 분야마다 소파가 비는 자리가 달라요'}</h2><p>${big ? `같은 만화라도 애니메이션 영화는 10위 안 ${say(m)}만 걸려요. ` : ''}조카는 초등 저학년 기준이고, 등급과 수위를 확인한 작품만 셌어요.</p><table class="v4 exits"><thead><tr><th>분야</th><th>조카와</th><th>부모님과</th></tr></thead><tbody>${l.sort((x, y) => y.by.kid.no / (y.by.kid.known || 1) - x.by.kid.no / (x.by.kid.known || 1)).map((x) => `<tr><th><a href="${page(st, `c/${catOf(x.id).key}/`)}">${x.label}</a><small>${ext(catUrl(catOf(x.id)), 'GenRank 순위')}</small></th>${['kid', 'parents'].map((k) => `<td><b>${say(x.by[k])}</b><small>첫 고비 ${first(x.by[k])}</small></td>`).join('')}</tr>`).join('')}</tbody></table>${weekLine(data)}`;
}
// ---- 이번 주 거실 퀴즈: 매주 새로 50위 안에 든 작품으로 문제가 바뀐다. 답은 이 기기에만 남긴다.
export function weekQuiz(data) {
  const seen = new Set(), l = data.cats.filter((c) => c.id !== 'film').flatMap((c) => c.items.map((x) => ({ ...x, cat: c.id }))).filter((x) => data.works[x.slug]?.a && !seen.has(x.slug) && seen.add(x.slug)).map((x) => ({ ...x, fresh: !x.prev || x.prev > 50, up: (x.prev || 99) - x.rank, no: judge(data.works[x.slug], TARGETS.parents).code === 'no' })).sort((a, b) => b.fresh - a.fresh || b.up - a.up || a.rank - b.rank);
  const no = l.filter((x) => x.no), ok = l.filter((x) => !x.no); return [ok[0], no[0], ok[1] || no[1]].filter(Boolean).sort((a, b) => a.rank - b.rank);
}
export function quizView(st, data, log = {}, now = null) {
  const q = weekQuiz(data); if (q.length < 2) return emptyView('이번 주 퀴즈'); const mine = log[data.week] || {}, done = q.filter((x) => mine[x.slug]), hit = done.filter((x) => (mine[x.slug] === 'no') === x.no).length, weeks = Object.keys(log).length;
  const open = q.find((x) => !mine[x.slug]), show = q.filter((x) => mine[x.slug] || x === open);
  return `<h2>이번 주 퀴즈: 부모님은 끝까지 보실까요?</h2><p>이번 주에 새로 뜬 ${q.length}편으로 내는 문제예요. 화요일마다 바뀌어요.</p><ol class="quiz">${show.map((x) => { const g = mine[x.slug], w = data.works[x.slug], s = simulate(w, 'parents'), right = (g === 'no') === x.no; return `<li><h3><a href="${workUrl(st, x.slug)}">${esc(short(w.n))}</a> <small>${catOf(x.cat).label} ${x.prev ? `${x.prev}위에서 ${x.rank}위` : `${x.rank}위로 새로 들어옴`} · ${LV[w.g]} · ${srcLink(data, x.slug)}</small></h3>${g ? `<p class="${right ? 'ok' : 'no'}"><b>${right ? '맞혔어요' : '틀렸어요'}</b> ${esc(s.line)}</p><small>${levelText(w, true)}</small>` : `<div class="act"><button type="button" class="btn" data-act="guess" data-slug="${esc(x.slug)}" data-say="ok">끝까지 보신다</button><button type="button" class="btn" data-act="guess" data-slug="${esc(x.slug)}" data-say="no">일어나신다</button></div>`}</li>`; }).join('')}</ol>${done.length ? `<p><b>${done.length}문제 중 ${hit}개 맞혔어요.</b> 지금까지 ${weeks}주 참여했어요.${now ? ` 다음 문제는 ${nextTuesday(now)}에 나와요.` : ''}</p>` : ''}${weekLine(data)}`;
}
// ---- 내 거실 안심 보관함: 통과한 작품을 이 기기에 담아 두고, 올 때마다 새 순위와 자료로 다시 판정한다
export function boxView(st, data, box = [], now = null) {
  const rows = box.filter((b) => data.works[b.s] && TARGETS[b.w]).map((b) => { const w = data.works[b.s], rule = whoOf(b.w, b.a); let hit = null; for (const c of data.cats) { if (c.id === 'film' && hit) continue; const x = c.items.find((y) => y.slug === b.s); if (x && (!hit || x.rank < hit.rank)) hit = { ...x, cat: c.id }; } return { ...b, w, t: rule, k: b.w, j: judge(w, rule), hit }; });
  const move = (h) => (!h ? '이번 주 50위 밖' : `${catOf(h.cat).label} ${h.rank}위${h.prev && h.prev !== h.rank ? `, 지난주 ${h.prev}위` : ''}`), fresh = new Set(data.cats.filter((c) => c.id !== 'film').flatMap((c) => c.items).filter((x) => !x.prev || x.prev > 50).map((x) => x.slug)).size;
  return `<h2>내 거실 안심 보관함</h2>${rows.length ? `<ul class="box">${rows.map((x) => `<li><div><a href="${workUrl(st, x.s)}">${esc(short(x.w.n))}</a><small>${x.t.label} · ${move(x.hit)} · ${srcLink(data, x.s)}</small></div><span class="say ${x.j.code}">${icon(x.j.code)}${SAY[x.j.code]}</span><button type="button" class="text" data-act="drop" data-slug="${esc(x.s)}" data-who="${x.k}">빼기<span class="sr"> ${esc(short(x.w.n))}</span></button></li>`).join('')}</ul>` : '<p>통과한 작품을 담아 두면 올 때마다 새 순위로 다시 판정해요. 이 기기에만 저장해요.</p>'}
<div class="act"><a class="btn" href="${page(st, `alarm/${st.with}.ics`)}" download="play-ok-${st.with}.ics">${icon('bell')}금·토 밤 9시 캘린더 알림 받기</a></div>
<p class="hint">매주 화요일 오전에 GenRank 새 순위와 새로 들어온 작품이 자동으로 반영돼요.${now ? ` 다음은 ${nextTuesday(now)}이에요.` : ''} ${data.week} 주차에는 ${fresh}편이 새로 50위 안에 들었어요.</p>`;
}
// ---- 거실 스크린: 입력칸과 판정 결과가 같은 스크린에 뜬다. 소파에는 고른 사람이 앉는다.
const SEATS = { parents: [[62, 1], [120, .92], [178, 1]], crush: [[92, 1], [148, .94]], kid: [[92, 1], [146, .68]], alone: [[120, 1]] };
export const sofaSvg = (w) => `<svg class="sofa" viewBox="0 0 240 62" aria-hidden="true" focusable="false">${SEATS[w].map(([x, k]) => `<g transform="translate(${x} 62) scale(${k})"><circle cx="0" cy="-43" r="12"/><path d="M-23 0v-13c0-11 9-17 23-17s23 6 23 17V0z"/></g>`).join('')}<path class="back" d="M14 62V38c0-7 5-12 12-12s12 5 12 12h164c0-7 5-12 12-12s12 5 12 12v24z"/></svg>`;
export function statView(st, data) {
  const a = data.answers, q = leadQuestion({ with: 'kid' }, data), s = q && judged(q, data, TARGETS.kid); let big, say, src;
  if (a?.works) { big = `${Math.floor((a.silent / a.works) * 100)}%`; say = `AI가 영화·애니를 ${a.works}번 추천하면서 <b>${a.silent}번</b>은 등급도 수위도 말하지 않았어요`; src = ext('https://www.genrank.com/ko-kr', `GenRank 질문 ${data.questions.length}개의 AI 답변 ${a.answers}개`); }
  else if (s?.known) { big = `${s.known}편 중 ${s.danger}편`; say = '“가족이랑 같이 보기 좋은” 한국 영화를 물었는데 <b>전체관람가가 아니었어요</b>'; src = ext(qUrl(q.slug), 'GenRank 질문'); } else return '';
  return `<h2>AI는 왜 믿고 틀면 안 될까요?</h2><div class="stat"><strong>${big}</strong><p>${say}</p></div><p class="src">${src} · 측정 주: ${data.week} 주차</p>`;
}
// 이번 주에 순위가 많이 오른 작품: 다시 와 볼 이유
export function moversView(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), seen = new Set(); const up = data.cats.filter((c) => c.id !== 'film').flatMap((c) => c.items.filter((x) => x.prev - x.rank >= 5 && data.works[x.slug]).map((x) => ({ ...x, cat: c.id, up: x.prev - x.rank }))).sort((a, b) => b.up - a.up).filter((x) => !seen.has(x.slug) && seen.add(x.slug)).slice(0, 6);
  if (!up.length) return '';
  return `<h2>이번 주 새로 뜬 작품, 틀어도 될까?</h2><ol class="ranks">${up.map((x) => { const j = judge(data.works[x.slug], rule); return `<li class="${j.code}"><span class="rk">+${x.up}</span><div><a href="${workUrl(st, x.slug)}">${esc(data.works[x.slug].n)}</a><small>${catOf(x.cat).label} ${x.prev}위에서 ${x.rank}위로${x.prev > 50 ? ', 새로 50위 안' : ''} · ${srcLink(data, x.slug)}</small></div><span class="say">${icon(j.code)}${SAY[j.code]}</span></li>`; }).join('')}</ol>${weekLine(data)}`;
}
// 첫 화면에 두는 실제 자료: 분야마다 이번 주 AI 추천 1위와 판정. 줄마다 GenRank 원본 순위로 가는 링크가 붙는다
export function firstView(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), t = whoOf(st.with, st.age), l = data.cats.filter((c) => c.id !== 'film').map((c) => ({ c, x: c.items.find((y) => data.works[y.slug]) })).filter((y) => y.x).map((y) => ({ ...y, w: data.works[y.x.slug], j: judge(data.works[y.x.slug], rule) }));
  const bad = l.filter((y) => y.j.code === 'no').length;
  if (!l.length) return emptyView('이번 주 순위'); return `<h2>이번 주 AI 추천 1위, ${esc(t.with)} 틀어도 될까요?</h2><p>${bad ? `분야별 1위 ${l.length}편 중 <b class="n">${bad}편</b>이 걸려요. 화요일마다 바뀌어요.` : '분야별 1위에 걸리는 작품이 없어요. 화요일마다 바뀌어요.'}</p><ol class="ranks tight">${l.map(({ c, x, w, j }) => `<li class="${j.code}"><div><a href="${workUrl(st, x.slug)}">${esc(short(w.n))}</a><small>${ext(catUrl(catOf(c.id)), `GenRank ${catOf(c.id).label} ${x.rank}위`)} · ${w.g == null ? '등급 모름' : LV[w.g]} ${srcLink(data, x.slug)}</small></div><span class="say">${icon(j.code)}${SAY[j.code]}</span></li>`).join('')}</ol>${weekLine(data)}`;
}
export const genLink = (slug) => ext(entUrl(slug), 'GenRank');
// 작품을 보여 주는 자리마다 바로 옆에 붙이는 원본 링크. 순위에 있는 작품은 https://www.genrank.com/ko-kr/e/작품, AI 답변에만 나온 작품은 그 질문 https://www.genrank.com/ko-kr/q/질문
export function srcLink(data, slug) { const w = data.works[slug]; if (w?.c?.length) return ext(entUrl(slug), 'GenRank 원본', 'gr'); const q = data.questions.find((x) => x.works.includes(slug)); return q ? ext(qUrl(q.slug), 'GenRank 질문', 'gr') : ext(catUrl(catOf('film')), 'GenRank 순위 밖', 'gr'); }
// 작품마다 GenRank 원본으로 가는 길: 작품, 순위, 이 작품이 나온 질문
export function genrankView(st, slug, data) {
  const w = data.works[slug], qs = data.questions.filter((q) => q.works.includes(slug)); const row = (l, a) => `<li><span>${l}</span>${a}</li>`;
  const list = [...(w.c.length ? [row('작품', ext(entUrl(slug), `${esc(short(w.n))} 원본 보기`))] : []), ...w.c.map(([id, n]) => row('순위', ext(catUrl(catOf(id)), `${catOf(id).label} ${n}위`))), ...qs.map((q) => row('질문', ext(qUrl(q.slug), esc(q.text))))];
  if (!list.length) list.push(row('분야', ext(catUrl(CATS[0]), 'GenRank 영화 순위 보기')));
  return `<h2>GenRank.com 원본</h2>${w.c.length || qs.length ? '' : '<p>이번 주 순위와 질문 답변에는 없는 작품이에요.</p>'}<ul class="orig">${list.join('')}</ul><p class="src">측정 주: ${data.week} 주차</p>`;
}
// 판정 한 줄 이름표. 결과 스크린과 티켓이 같은 말을 쓴다: 하나라도 걸리면 불가, 걸린 건 없어도 모르는 게 있으면 확인 필요, 모두 통과해야 허가
export const verdictOf = (s) => (s.danger ? { code: 'no', stamp: '상영 불가', save: '경보 티켓 저장', head: '거실 민망 경보', big: `${s.n}편 중 ${s.danger}편`, count: `${s.danger}편`, what: '걸리는 작품', title: '틀지 마세요' } : s.ask ? { code: 'ask', stamp: '확인 필요', save: '확인 필요 티켓 저장', head: '틀기 전 확인', big: `${s.n}편 중 ${s.ask}편`, count: `${s.ask}편`, what: '확인할 작품', title: '확인하고 트세요' } : { code: 'ok', stamp: '상영 허가', save: '상영 허가 티켓 저장', head: '거실 상영 허가', big: `${s.ok}편 통과`, count: `${s.ok}편`, what: '통과한 작품', title: '틀어도 돼요' });
// 결과를 대표하는 한 편: 지수가 가장 높은 작품. 청불인데 수위 자료가 없으면 지수 없이 이름만 쓴다
export const nameOf = (x) => (x.w ? short(x.w.n) : x.name);
export const worstOf = (rows, st, rule) => { const l = rows.filter((r) => r.w && r.j.code !== 'ask').map((r) => ({ ...r, at: awkward(r.w, st.with, rule) })), bad = l.filter((r) => r.j.code === 'no'), hold = rows.find((r) => r.j.code === 'ask'); if (!bad.length && hold) return { ...hold, at: null }; return (bad.length ? bad : l).sort((a, b) => (b.at ?? 59) - (a.at ?? 59))[0] || null; };
// 단톡방과 X에 붙는 한 줄
export function shareLine(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), t = whoOf(st.with, st.age), s = summarize(st.found, data, rule), v = verdictOf(s), x = worstOf(s.rows, st, rule); if (!x) return `틀어도 돼요? ${v.stamp}`;
  return `AI가 ${t.spot} 〈${nameOf(x)}〉 틀라고 함 → ${v.stamp}${x.at == null ? '' : `. ${simulate(x.w, st.with, rule).line} (${TARGETS[st.with].idx} ${x.at})`}`;
}
const aiSaid = (r) => (!r.said ? '' : r.said.level ? 'AI가 수위를 적음' : r.said.unsure ? 'AI는 수위를 모른다고 함' : r.said.grade ? 'AI는 등급만 적음' : 'AI는 등급도 수위도 안 적음');
// 판정 다음에 할 일 한 줄기: 고른다 -> 볼 곳을 찾거나 같이 볼 사람에게 보낸다 -> 틀고 폰 뒤집기를 켠다
export function nextPicks(st, data) {
  const rule = ruleOf(st.with, st.cut, st.age), s = summarize(st.found, data, rule), skip = new Set(st.found.map((f) => f.slug).filter(Boolean)); const hit = (slug) => { let h = null; for (const c of data.cats) { if (c.id === 'film') continue; const x = c.items.find((y) => y.slug === slug); if (x && (!h || x.rank < h.rank)) h = { cat: c.id, rank: x.rank }; } return h; };
  const mine = s.rows.filter((r) => r.j.code === 'ok').slice(0, 2).map((r) => ({ slug: r.slug, w: r.w, mine: true, hit: hit(r.slug) })); const more = []; for (const r of s.rows.filter((x) => x.j.code === 'no')) { const [a] = alternatives(r.slug, data, rule, skip); if (a) { skip.add(a.slug); more.push({ slug: a.slug, w: a.w, hit: { cat: a.cat, rank: a.rank } }); } }
  const fill = safePicks(data, st.with, rule, 12).filter((x) => !skip.has(x.slug)).map((x) => ({ slug: x.slug, w: x.w, hit: { cat: x.cat, rank: x.rank } })); return [...mine, ...more, ...fill].slice(0, 3);
}
export function nextView(st, data) {
  const l = nextPicks(st, data); if (!l.length) return ''; const p = l.find((x) => x.slug === st.pick) || l[0], name = esc(short(p.w.n)), v = verdictOf(summarize(st.found, data, ruleOf(st.with, st.cut, st.age))), src = p.hit ? `${ext(catUrl(catOf(p.hit.cat)), `GenRank ${catOf(p.hit.cat).label} ${p.hit.rank}위`)} · ` : '';
  return `<div class="next" id="next"><h2>${{ ok: '이제 골라서 트세요', ask: '확인된 이 작품부터 트세요', no: '대신 이걸 트세요' }[v.code]}</h2><fieldset><legend class="sr">틀 작품</legend><div class="opts">${l.map((x) => `<div class="card"><label><input type="radio" name="pick" value="${esc(x.slug)}"${x === p ? ' checked' : ''}><span>${icon('ok')}<b>${esc(short(x.w.n))}</b><small>${GRADE[x.w.g]} · ${x.mine ? '받은 추천에서 통과' : `이번 주 AI 추천 ${catOf(x.hit.cat).label} ${x.hit.rank}위`}</small></span></label><p class="src">${srcLink(data, x.slug)}</p></div>`).join('')}</div></fieldset><p class="src">〈${name}〉 ${src}<a href="${workUrl(st, p.slug)}">항목별 수위</a> · 측정 주: ${data.week} 주차</p><div class="act"><button type="button" class="btn main" data-act="arm">${icon('play')}〈${name}〉 틀고 폰 뒤집기 대기</button><a class="btn half" href="https://search.naver.com/search.naver?query=${encodeURIComponent(`${short(p.w.n)} 다시보기`)}" target="_blank" rel="noopener">${icon('out')}볼 곳 찾기</a><button type="button" class="btn half" data-act="invite">${icon('send')}이거 보자고 보내기</button></div></div>`;
}
export function inviteLine(st, data) { const l = nextPicks(st, data), p = l.find((x) => x.slug === st.pick) || l[0]; return `오늘 〈${short(p.w.n)}〉 볼래? ${GRADE[p.w.g]}라 ${whoOf(st.with, st.age).with} 봐도 괜찮대.`; }
export function resultView(st, data) {
  const t = whoOf(st.with, st.age), rule = ruleOf(st.with, st.cut, st.age), s = summarize(st.found, data, rule);
  if (!s.n) return `<div class="empty">${icon('ask')}<p><b>이 글에서 작품 제목을 찾지 못했어요.</b> 제목이 들어 있는 부분을 붙여 넣거나, 제목을 한 줄에 하나씩 적어 주세요.</p></div>`;
  const skip = new Set(st.found.map((f) => f.slug).filter(Boolean)); const order = { no: 0, ask: 1, ok: 2 };
  const rows = [...s.rows].sort((a, b) => order[a.j.code] - order[b.j.code]).map((r) => { let alt = null; if (r.j.code === 'no') { [alt] = alternatives(r.slug, data, rule, skip); if (alt) skip.add(alt.slug); } return { ...r, alt }; });
  const item = (r) => `<li class="${r.j.code}"><div class="ft">${icon(r.j.code)}<div><b>${r.w ? `<a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a>` : esc(r.name)}</b>${r.w ? ` ${srcLink(data, r.slug)}` : ''}${r.j.over.length ? `<p class="why">${r.j.over.slice(0, 2).map((x) => `${WHY[x.i]} <b>${LV[x.v]}급</b>`).join('<br>')}</p>` : `<p class="why">${r.w ? (r.w.g == null ? '등급 모름' : GRADE[r.w.g]) : '자료에 없는 작품'}</p>`}<small>${r.w ? (r.j.over.length ? GRADE[r.w.g] : esc(reason(r.j))) : '틀기 전에 등급을 확인하세요'}${aiSaid(r) ? ` · ${aiSaid(r)}` : ''}</small>${r.w?.a ? `<small class="lv">영등위: ${levelText(r.w, true)} · ${idx} ${awkward(r.w, st.with, rule)}</small>` : ''}</div><span class="say">${SAY[r.j.code]}</span></div>${r.alt ? `<p class="alt">대신 <a href="${workUrl(st, r.alt.slug)}">${esc(r.alt.w.n)}</a> <small>${LV[r.alt.w.g]} · AI 추천 ${catOf(r.alt.cat).label} ${r.alt.rank}위 · ${srcLink(data, r.alt.slug)}</small></p>` : ''}</li>`;
  const v = verdictOf(s), worst = worstOf(rows, st, rule), near = { no: `AI가 ${esc(t.spot)} 〈${esc(nameOf(worst))}〉 틀라고 함`, ask: '걸린 작품은 없지만 확인할 작품', ok: `${esc(t.near)} 걸리는 작품이 없어요` }[v.code], idx = TARGETS[st.with].idx;
  const films = rows.filter((r) => r.w?.a).map((r) => r.slug), pick = films.includes(st.sim) ? st.sim : worst?.at != null ? worst.slug : films[0];
  const meter = `${worst?.at != null ? `<div class="meter">${volBar(worst.at, worst.j.code, idx)}${worst.j.over.length ? `<p class="warn">${esc(t.spot)} 생존 경고 · ${esc(reason(worst.j))}</p>` : ''}</div>` : ''}`, sim = pick ? simView(st, data, { slug: pick, phase: st.phase ?? 2, films }) : '';
  const head = `<div class="hall${st.play ? ' go' : ''}"><div class="scr"><p class="alarm${{ no: '', ok: ' calm', ask: ' wait' }[v.code]}"><span>${near}</span><strong>${v.big}</strong></p><i class="stamp ${v.code}">${v.stamp}</i>${st.play ? `<div class="run" aria-hidden="true"><div>${rows.slice(0, 8).map((r) => `<span class="${r.j.code}">${esc(r.w ? short(r.w.n) : r.name)}</span>`).join('')}</div></div>` : ''}</div></div>`;
  return `<div class="verdict">${head}${st.src ? `<p class="src">GenRank가 AI에게 “${esc(st.src.text)}”라고 물어 받은 답에 나온 작품이에요. ${ask(st.src)}</p>` : ''}${meter}${nextView(st, data)}<h2>작품별 판정</h2><dl class="rates">${st.shared ? '' : `<div><dt>AI가 수위를 알려 주지 않은 비율</dt><dd><b>${s.noLevelPct}%</b><small>${s.n}편 중 ${s.noLevel}편${s.unsure ? `, ‘모름’ ${s.unsure}편` : ''}</small></dd></div>`}<div><dt>영등위 자료로 판정</dt><dd><b>${s.n - s.ask}편</b><small>걸림 ${s.danger} · 통과 ${s.ok} · 확인 필요 ${s.ask}</small></dd></div></dl>
${rows.some((r) => r.j.code !== 'ok') ? `<ul class="found">${rows.filter((r) => r.j.code !== 'ok').map(item).join('')}</ul>` : ''}${s.ok ? `<details class="passed"${s.danger + s.ask ? '' : ' open'}><summary>${icon('ok')}<span>통과 ${s.ok}편 <small>${rows.filter((r) => r.j.code === 'ok').slice(0, 3).map((r) => esc(short(r.w.n))).join(', ')}${s.ok > 3 ? ` 외 ${s.ok - 3}편` : ''}</small></span></summary><ul>${rows.filter((r) => r.j.code === 'ok').map((r) => `<li><a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a> <small>${GRADE[r.w.g]} · ${levelText(r.w, true)} · ${srcLink(data, r.slug)}</small></li>`).join('')}</ul></details>` : ''}
${sim}<div class="act"><button type="button" class="btn" data-act="ticket">${icon('save')}${v.save}</button><button type="button" class="btn half" data-act="share">${icon('send')}판정 보내기</button>${s.ok ? `<button type="button" class="btn half" data-act="keep">${icon('box')}통과작 담기</button>` : `<button type="button" class="btn half" data-act="post">${icon('out')}X에 올리기</button>`}</div><details class="fold small again"><summary>AI에게 다시 물어볼 문장</summary><pre id="asktext">${esc(askText(st.with, rule, st.age, rows.filter((r) => r.j.code === 'no').map((r) => short(r.w.n)).slice(0, 8)))}</pre><button type="button" class="btn" data-act="reask">${icon('link')}이 문장 복사</button></details>${weekLine(data)}</div>`;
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
  const x = worstOf(s.rows, st, ruleOf(st.with, st.cut, st.age)), film = nameOf(x || rows[0]), idx = TARGETS[st.with].idx, code = x?.j.code || 'ask'; const paper = '#f6f3ea';
  const big = `〈${cutText(film, 14)}〉`, units = [...big].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : 0.58), 0), size = Math.min(132, Math.floor(840 / units)); const rest = rows.filter((r) => !x || nameOf(r) !== nameOf(x)).slice(0, 4);
  const sim = x?.at == null ? null : simulate(x.w, st.with, ruleOf(st.with, st.cut, st.age));
  const holes = Array.from({ length: 13 }, (_, i) => `<rect x="${46 + i * 78}" y="26" width="42" height="26" rx="5" fill="${paper}"/><rect x="${46 + i * 78}" y="1298" width="42" height="26" rx="5" fill="${paper}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><style>text{font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif}</style><rect width="1080" height="1350" fill="#0d0f14"/>${holes}<rect x="50" y="78" width="980" height="1194" fill="${paper}"/>
<text x="120" y="160" font-size="34" font-weight="700" fill="${mute}">${v.head}</text><text x="960" y="160" text-anchor="end" font-size="34" fill="${mute}">${esc(t.label)} 기준${st.cut ? '(직접 조정)' : ''}</text>
<text x="120" y="268" font-size="58" font-weight="700" letter-spacing="-2" fill="${ink}">AI가 ${esc(t.spot)}</text><text x="${120 - Math.round(size * 0.42)}" y="${300 + size * 0.86}" font-size="${size}" font-weight="800" letter-spacing="-${Math.round(size * 0.045)}" fill="${ink}">${esc(big)}</text><text x="120" y="${370 + size * 0.86}" font-size="58" font-weight="700" letter-spacing="-2" fill="${ink}">틀라고 함</text>
<g transform="translate(0 -52) rotate(-6 700 578)" fill="none" stroke="${tone}"><rect x="440" y="500" width="520" height="156" rx="12" stroke-width="11"/><rect x="458" y="518" width="484" height="120" rx="6" stroke-width="4"/><text x="700" y="613" text-anchor="middle" font-size="98" font-weight="800" letter-spacing="-3" fill="${tone}" stroke="none">${v.stamp}</text></g>
${sim ? `${roomSvg(st.with, sim.steps[2].tier, 'x="120" y="638" width="840" height="443"')}<text x="120" y="1132" font-size="${Math.min(46, Math.floor(840 / ([...sim.line].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 0.96 : 0.5), 0))))}" font-weight="800" letter-spacing="-1" fill="${tone}">${esc(sim.line)}</text><text x="120" y="1170" font-size="26" fill="${ink}">${idx} ${x.at} · ${esc(x.j.over.length ? reason(x.j) : quip(x.at, st.with))} · 수위로 계산한 상상</text>` : `<text x="120" y="760" font-size="40" font-weight="700" fill="${ink}">${code === 'no' ? '청소년관람불가 작품이에요' : '등급이나 수위 자료를 찾지 못했어요'}</text>${rest.map((r, i) => `<text x="120" y="${850 + i * 56}" font-size="34" font-weight="700" fill="${ink}">${esc(cutText(nameOf(r), 16))}</text><text x="960" y="${850 + i * 56}" text-anchor="end" font-size="32" fill="${{ no: red, ok: green, ask: amb }[r.j.code]}">${SAY[r.j.code]}</text>`).join('')}`}
<path d="M120 1188H960" stroke="${ink}" stroke-width="2"/>${st.shared ? '' : `<text x="120" y="1224" font-size="30" fill="${ink}">AI가 수위를 안 알려 준 비율 ${s.noLevelPct}%</text>`}<text x="960" y="1224" text-anchor="end" font-size="30" font-weight="700" fill="${ink}">${s.n}편 중 ${v.what} ${v.count}</text><text x="120" y="1256" font-size="22" fill="${mute}">틀어도 돼요? · 순위 GenRank.com ${data.week} 주차 · 등급 영상물등급위원회</text></svg>`;
}
export { WHY, sourceName, judge, reason, entUrl, qUrl };
