// 상태를 HTML 문자열로 바꾼다. 빌드(미리 그리기)와 브라우저가 같은 함수를 쓴다.
import { AXES, WHY, LEVELS, LV, GRADE, CATS, TARGETS, ruleOf, judge, reason, firstPass, dropRate, alternatives, summarize, sameGrade, catUrl, entUrl, qUrl } from './core.js';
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

export const targetPicker = (st) => `<fieldset id="who"><legend>오늘 누구랑 보나요?</legend><div class="who">${Object.entries(TARGETS).map(([k, t]) => `<label><input type="radio" name="with" value="${k}"${st.with === k ? ' checked' : ''}><span>${t.label}</span></label>`).join('')}</div></fieldset>`;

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
  const cat = data.cats.find((c) => c.id === st.cat), t = TARGETS[st.with], rule = ruleOf(st.with, st.cut), r = dropRate(cat, data.works, rule), top = dropRate(cat, data.works, rule, 10), h = r.hit;
  const lead = h ? (h.rank === 1 ? `${esc(t.with)} 볼 ${catOf(st.cat).label}, <b class="g">1위</b>부터 틀어도 돼요` : `${esc(t.with)} 볼 ${catOf(st.cat).label}, AI 추천 <b>${h.rank}위</b>에서${h.rank > 4 ? '야' : ' 처음'} 나와요`) : `${esc(t.with)} 볼 ${catOf(st.cat).label}, AI 추천 <b>50위 안에 없어요</b>`;
  return `<h2>${lead}</h2><p>${h ? `첫 통과작은 <a href="${workUrl(st, h.slug)}">${esc(h.w.n)}</a>. ` : ''}${top.known ? top.no === top.known ? `1~10위에서 판정한 <b>${top.known}편은 모두 탈락</b>이에요.` : top.no ? `1~10위에서 판정한 ${top.known}편 중 <b>${top.no}편이 탈락</b>(${top.pct}%)이에요.` : `1~10위에서 판정한 ${top.known}편은 모두 통과예요.` : ''}</p>
<div class="catrow"><label for="cat">분야</label><select id="cat">${CATS.map((c) => `<option value="${c.id}"${c.id === st.cat ? ' selected' : ''}>${c.label}</option>`).join('')}</select></div>
${filmSvg(cat, data, rule)}<p class="key"><span class="no">${icon('no')}걸림 ${r.no}</span><span class="ok">${icon('ok')}통과 ${r.ok}</span><span class="ask">${icon('ask')}확인 필요 ${r.ask}</span></p>
<p class="src">측정 주: ${data.week} 주차 · 순위 ${ext(catUrl(catOf(st.cat)), 'GenRank.com')} · 등급 ${ext('https://www.kmrb.or.kr/main/gd/grade/selectGradeList.do?category=MV&mi=1090', '영상물등급위원회')} ${data.checkedAt} 확인</p>`;
}
// 등급만으로는 안 보이는 것: 항목 일곱 개를 심의표로
export function axisView(w, rule) {
  if (!w.a) return `<p class="hint">${w.g == null ? '영등위 등급을 찾지 못했어요. 틀기 전에 직접 확인하세요.' : `${GRADE[w.g]} 등급만 확인했어요. ${w.s === 'kobis' ? '영등위 온라인 자료가 2009년부터라' : ''} 항목별 수위는 공개 자료에서 찾지 못했어요.`}</p>`;
  return `<table class="axis"><thead><tr><th scope="col">항목</th>${LEVELS.map((l) => `<th scope="col">${LV[l]}</th>`).join('')}</tr></thead><tbody>${w.a.map((v, i) => { const bad = rule && v > rule.cut[i]; return `<tr class="${bad ? 'over' : ''}"><th scope="row">${AXES[i]}</th>${LEVELS.map((l) => `<td class="${l <= v ? 'on' : ''}${rule && l === rule.cut[i] ? ' cut' : ''}">${l === v ? `<span>${LV[l]}${bad ? ' 넘음' : ''}</span>` : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table>${rule ? '<p class="hint">세로 굵은 선이 통과 기준이에요. 선을 넘은 항목이 빨간색이에요.</p>' : ''}`;
}
export function rankList(st, data, all = false) {
  const cat = data.cats.find((c) => c.id === st.cat), rule = ruleOf(st.with, st.cut), rows = firstPass(cat, data.works, rule).rows; const show = all || st.more ? rows : rows.slice(0, 10);
  return `<h2>${catOf(st.cat).label} 순위대로 판정</h2><ol class="ranks">${show.map((r) => `<li class="${r.j.code}"><span class="rk">${r.rank}위</span><div><a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a><small>${r.w.g == null ? '' : `${LV[r.w.g]} · `}${esc(reason(r.j))}</small></div><span class="say">${icon(r.j.code)}${SAY[r.j.code]}</span></li>`).join('')}</ol>${show.length < rows.length ? `<button type="button" class="btn" data-act="more">${rows.length}편 모두 보기</button>` : ''}${weekLine(data, ext(catUrl(catOf(st.cat)), 'GenRank.com'))}`;
}
export function gradeGap(st, data) {
  const s = sameGrade(data.works); if (!s.n) return '';
  const pick = (hot) => Object.entries(data.works).filter(([, w]) => w.g === 15 && w.a && (w.a[1] > 12) === hot && w.c?.length).sort((a, b) => Math.min(...a[1].c.map((x) => x[1])) - Math.min(...b[1].c.map((x) => x[1])) || (hot ? 0 : a[1].a[1] - b[1].a[1])).slice(0, 4);
  const li = (l) => l.map(([slug, w]) => `<li><a href="${workUrl(st, slug)}">${esc(w.n)}</a> <small>선정성 ${LV[w.a[1]]}급</small></li>`).join('');
  return `<h2>같은 15세인데 ${s.hot}편은 민망하고 ${s.calm}편은 괜찮아요</h2><p>15세 관람가 ${s.n}편의 선정성만 따로 봤어요. 등급 숫자만 보면 이 차이를 알 수 없어요.</p><div class="two"><div><h3 class="no">부모님 옆이라면 피할 15세</h3><ul>${li(pick(true))}</ul></div><div><h3 class="ok">부모님과 봐도 되는 15세</h3><ul>${li(pick(false))}</ul></div></div><p class="src">영상물등급위원회 내용정보 ${data.checkedAt} 확인 · 작품은 GenRank ${data.week} 주차 순위에서 골랐어요</p>`;
}
// GenRank 질문에 AI가 실제로 답한 작품을 같은 기준으로 판정 (AI 서비스를 나누지 않고 합쳐서 센다)
export function questionView(st, data) {
  return `<h2>“같이 보기 좋은 작품”을 물었더니</h2><p>GenRank가 AI에게 실제로 한 질문이에요. 답에 나온 작품을 상황에 맞는 기준으로 다시 판정했어요.</p><ul class="qs">${data.questions.map((q) => { const s = summarize(q.works.map((slug) => ({ slug })), data, TARGETS[q.with]); const bad = s.rows.filter((r) => r.j.code === 'no'); const known = s.n - s.ask; return `<li><h3>${esc(q.text)}</h3><p>${s.danger ? `<b class="n">${known}편 중 ${s.danger}편</b>이` : `<b class="g">${known}편 모두</b>`} ${TARGETS[q.with].label} 기준${s.danger ? '에 걸려요' : '을 통과했어요'}.${s.ask + (q.unknown || 0) ? ` 판정할 자료가 없는 ${s.ask + (q.unknown || 0)}편은 뺐어요.` : ''}</p>${bad.length ? `<p class="hint">${bad.slice(0, 5).map((r) => `${esc(r.w.n)}(${LV[r.w.g]})`).join(', ')}${bad.length > 5 ? ` 외 ${bad.length - 5}편` : ''}</p>` : ''}${weekLine(data, ext(qUrl(q.slug), 'GenRank 질문 보기'))}</li>`; }).join('')}</ul>${data.answers ? `<p>AI 답변 ${data.answers.answers}개에 나온 작품 ${data.answers.works}편 중 <b>${data.answers.silent}편(${Math.round((data.answers.silent / data.answers.works) * 100)}%)</b>은 등급이나 수위 이야기가 없었어요.</p>` : ''}`;
}
export function resultView(st, data) {
  const t = TARGETS[st.with], rule = ruleOf(st.with, st.cut), s = summarize(st.found, data, rule);
  if (!s.n) return `<div class="empty">${icon('ask')}<p><b>이 글에서 작품 제목을 찾지 못했어요.</b> 제목이 들어 있는 부분을 붙여 넣거나, 제목을 한 줄에 하나씩 적어 주세요.</p></div>`;
  const skip = new Set(st.found.map((f) => f.slug).filter(Boolean)); const order = { no: 0, ask: 1, ok: 2 };
  const rows = [...s.rows].sort((a, b) => order[a.j.code] - order[b.j.code]).map((r) => { let alt = null; if (r.j.code === 'no') { [alt] = alternatives(r.slug, data, rule, skip); if (alt) skip.add(alt.slug); } return { ...r, alt }; });
  const head = s.danger ? `<p class="alarm"><span>${esc(t.near)} 틀었다가 ${t.mood} 작품</span><strong>${s.n}편 중 ${s.danger}편</strong></p>` : `<p class="alarm calm"><span>${esc(t.near)} 걸리는 작품이 없어요</span><strong>${s.ok}편 통과</strong></p>`;
  return `<div class="verdict">${head}<dl class="rates">${st.shared ? '' : `<div><dt>AI가 등급·수위를 안 적은 비율</dt><dd><b>${s.silentPct}%</b><small>${s.n}편 중 ${s.silent}편</small></dd></div>`}<div><dt>확인 필요</dt><dd><b>${s.ask}편</b><small>등급이나 항목별 수위를 못 찾았어요</small></dd></div></dl>
<ul class="found">${rows.map((r) => `<li class="${r.j.code}"><div class="ft">${icon(r.j.code)}<div><b>${r.w ? `<a href="${workUrl(st, r.slug)}">${esc(r.w.n)}</a>` : esc(r.name)}</b><small>${r.w ? `${r.w.g == null ? '등급 모름' : GRADE[r.w.g]} · ${esc(reason(r.j))}` : '아직 자료에 없는 작품이에요. 틀기 전에 등급을 확인하세요'}${r.warned ? ' · AI가 수위를 언급함' : ''}</small></div><span class="say">${SAY[r.j.code]}</span></div>${r.alt ? `<p class="alt">대신 <a href="${workUrl(st, r.alt.slug)}">${esc(r.alt.w.n)}</a> <small>${LV[r.alt.w.g]} · AI 추천 ${catOf(r.alt.cat).label} ${r.alt.rank}위</small></p>` : ''}</li>`).join('')}</ul>
<div class="act"><button type="button" class="btn main" data-act="ticket">${icon('save')}경보 티켓 저장</button><button type="button" class="btn" data-act="share">${icon('link')}결과 링크 복사</button></div>${weekLine(data)}</div>`;
}
export function rulesView(st) {
  const r = ruleOf(st.with, st.cut); const sel = (v, i, l) => `<label><span>${l}</span><select data-cut="${i}">${LEVELS.map((x) => `<option value="${x}"${x === v ? ' selected' : ''}>${LV[x]}${x === 19 ? '도 괜찮음' : '까지'}</option>`).join('')}</select></label>`;
  return `<p>${TARGETS[st.with].label} 기준: ${st.cut ? '직접 바꾼 기준이에요.' : `${TARGETS[st.with].rule}.`}</p><div class="cuts">${sel(r.top, 0, '관람등급')}${AXES.map((a, i) => sel(r.cut[i], i + 1, a)).join('')}</div>${st.cut ? '<button type="button" class="btn" data-act="uncut">원래 기준으로</button>' : ''}<p class="hint">통과 기준은 영등위 기준이 아니라 우리가 정한 값이에요. 사람마다 다르니 바꿔 쓰세요.</p>`;
}
export const errorView = (msg) => `<div class="empty" role="alert">${icon('ask')}<p><b>작품 자료를 불러오지 못했어요.</b> ${esc(msg)}</p><button type="button" class="btn" data-act="retry">다시 불러오기</button></div>`;

// ---- 공유 이미지: 거실 민망 경보 티켓 1080x1350 ----
const cutText = (t, k) => { let w = 0, o = ''; for (const ch of t) { w += ch.charCodeAt(0) > 255 ? 1 : 0.58; if (w > k) return `${o.trim()}…`; o += ch; } return t; };
export function ticketSvg(st, data) {
  const t = TARGETS[st.with], s = summarize(st.found, data, ruleOf(st.with, st.cut)); const ord = { no: 0, ask: 1, ok: 2 }; const rows = [...s.rows].sort((a, b) => ord[a.j.code] - ord[b.j.code]).slice(0, 7); const red = '#c3221a', green = '#12664a', ink = '#17191c', mute = '#565b60', amb = '#7a5000'; const tone = s.danger ? red : green;
  const line = (r, i) => { const y = 640 + i * 66, c = { no: red, ok: green, ask: amb }[r.j.code]; return `<text x="120" y="${y}" font-size="34" font-weight="700" fill="${ink}">${esc(cutText(r.w ? r.w.n : r.name, 15))}</text><text x="960" y="${y}" text-anchor="end" font-size="30" font-weight="700" fill="${c}">${esc(r.j.over.length ? `${AXES[r.j.over[0].i]} ${LV[r.j.over[0].v]}급` : r.j.code === 'no' ? LV[r.w.g] : SAY[r.j.code])}</text>`; };
  const dots = Array.from({ length: 27 }, (_, i) => `<circle cx="${60 + i * 37}" cy="1130" r="7" fill="${tone}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><style>text{font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif}</style><rect width="1080" height="1350" fill="${tone}"/><path d="M50 50H1030V1090A40 40 0 001030 1170V1300H50V1170A40 40 0 0050 1090Z" fill="#fbfbf9"/>${dots}
<text x="120" y="150" font-size="34" font-weight="700" fill="${mute}">${s.danger ? '거실 민망 경보' : '거실 상영 허가'}</text><text x="960" y="150" text-anchor="end" font-size="34" fill="${mute}">${esc(t.label)} 기준${st.cut ? '(직접 조정)' : ''}</text><text x="116" y="262" font-size="78" font-weight="800" letter-spacing="-3" fill="${ink}">${s.danger ? '틀지 마세요' : '틀어도 돼요'}</text><text x="116" y="440" font-size="150" font-weight="800" letter-spacing="-6" fill="${tone}">${s.danger ? `${s.danger}편` : `${s.ok}편`}</text><text x="960" y="400" text-anchor="end" font-size="34" fill="${mute}">AI가 추천한 ${s.n}편 중</text><text x="960" y="442" text-anchor="end" font-size="34" fill="${mute}">${s.danger ? '걸리는 작품' : '통과한 작품'}</text><path d="M120 500H960" stroke="${ink}" stroke-width="4"/><text x="120" y="565" font-size="28" fill="${mute}">작품</text><text x="960" y="565" text-anchor="end" font-size="28" fill="${mute}">이유</text>${rows.map(line).join('')}
${st.shared ? `<text x="120" y="1232" font-size="34" fill="${ink}">틀기 전에 확인하세요</text>` : `<text x="120" y="1232" font-size="34" fill="${ink}">AI가 등급·수위를 안 적은 비율</text><text x="960" y="1236" text-anchor="end" font-size="52" font-weight="800" fill="${ink}">${s.silentPct}%</text>`}<text x="120" y="1280" font-size="24" fill="${mute}">틀어도 돼요? · 순위 GenRank.com ${data.week} 주차 · 등급 영상물등급위원회</text></svg>`;
}
export { WHY, sourceName, judge, reason, entUrl };
